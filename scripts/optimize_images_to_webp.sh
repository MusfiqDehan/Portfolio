#!/usr/bin/env bash
set -euo pipefail

# WebP conversion for all images in a folder (recursively).
# - Creates .webp files alongside originals.
# - Skips conversion if output is newer (unless --force).
# - Optionally skips writing if WebP is larger (default).
# - Supports both lossless (default) and lossy (--lossy) modes.
#
# Dependencies:
#   - cwebp (required)
#   - gif2webp (optional, for animated GIFs)
#
# Install on Ubuntu/Debian:
#   sudo apt-get update && sudo apt-get install -y webp

usage() {
  cat <<'EOF'
Usage:
  scripts/optimize_images_to_webp.sh <folder> [options]

Options:
  --force            Rebuild WebP even if up-to-date.
  --lossy            Use lossy WebP encoding (recommended for photos).
  --quality <1-100>  Lossy quality (default: 80). Only used with --lossy.
  --allow-larger     Keep WebP even if it ends up larger than original.
  --keep-metadata    Preserve metadata (EXIF/XMP/ICC). Larger files.
  --dry-run          Print what would happen without writing files.
  -h, --help         Show help.

Examples:
  scripts/optimize_images_to_webp.sh assets/images
  scripts/optimize_images_to_webp.sh assets/images --force
EOF
}

require_cmd() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "Error: required command '$1' not found." >&2
    exit 1
  fi
}

if [[ ${1:-} == "-h" || ${1:-} == "--help" || $# -lt 1 ]]; then
  usage
  exit 0
fi

ROOT_DIR="$1"
shift || true

FORCE=0
LOSSY=0
QUALITY=80
ALLOW_LARGER=0
KEEP_METADATA=0
DRY_RUN=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --force) FORCE=1; shift ;;
    --lossy) LOSSY=1; shift ;;
    --quality)
      if [[ -z ${2:-} ]]; then
        echo "Error: --quality requires a value (1-100)." >&2
        exit 2
      fi
      QUALITY="$2"
      shift 2
      ;;
    --allow-larger) ALLOW_LARGER=1; shift ;;
    --keep-metadata) KEEP_METADATA=1; shift ;;
    --dry-run) DRY_RUN=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *)
      echo "Unknown option: $1" >&2
      usage
      exit 2
      ;;
  esac
done

if [[ $LOSSY -eq 1 ]]; then
  if ! [[ "$QUALITY" =~ ^[0-9]+$ ]] || [[ "$QUALITY" -lt 1 || "$QUALITY" -gt 100 ]]; then
    echo "Error: --quality must be an integer between 1 and 100." >&2
    exit 2
  fi
fi

if [[ ! -d "$ROOT_DIR" ]]; then
  echo "Error: folder not found: $ROOT_DIR" >&2
  exit 1
fi

require_cmd cwebp

# Find common raster formats.
# Note: JPEG -> WebP 'lossless' is lossless relative to decoded pixels (JPEG is already lossy).
mapfile -d '' FILES < <(
  find "$ROOT_DIR" -type f \( \
    -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' -o \
    -iname '*.gif' -o -iname '*.tif' -o -iname '*.tiff' -o \
    -iname '*.bmp' -o -iname '*.webp' \
  \) -print0
)

if [[ ${#FILES[@]} -eq 0 ]]; then
  echo "No images found under: $ROOT_DIR"
  exit 0
fi

converted=0
skipped=0
failed=0

for src in "${FILES[@]}"; do
  # Output path: same folder, .webp extension.
  base_no_ext="${src%.*}"
  out="${base_no_ext}.webp"

  # If input is already .webp, re-encode in-place to a temp then replace.
  # This can sometimes reduce size (or increase). We treat it like any other conversion.

  if [[ $FORCE -eq 0 && -f "$out" && "$out" -nt "$src" ]]; then
    ((skipped++)) || true
    continue
  fi

  if [[ $DRY_RUN -eq 1 ]]; then
    echo "Would convert: $src -> $out"
    ((converted++)) || true
    continue
  fi

  tmp="${out}.tmp.$$"
  rm -f "$tmp" >/dev/null 2>&1 || true

  # Base cwebp flags:
  # -mt: multithreaded
  # -quiet: less noise
  # Lossless:
  #   -lossless: lossless encoding
  #   -z 9: max compression effort
  # Lossy:
  #   -q: quality (1-100)
  #   -m 6: slower/denser compression
  if [[ $LOSSY -eq 1 ]]; then
    cwebp_args=("-q" "$QUALITY" "-m" "6" "-mt" "-quiet")
  else
    cwebp_args=("-lossless" "-z" "9" "-mt" "-quiet")
  fi

  if [[ $KEEP_METADATA -eq 1 ]]; then
    cwebp_args+=("-metadata" "all")
  else
    cwebp_args+=("-metadata" "none")
  fi

  ext="${src##*.}"
  ext_lower="${ext,,}"

  if [[ "$ext_lower" == "gif" ]]; then
    # Prefer gif2webp for GIFs (supports animation). If not available, skip with warning.
    if command -v gif2webp >/dev/null 2>&1; then
      if [[ $LOSSY -eq 1 ]]; then
        gif2webp_args=("-q" "$QUALITY" "-m" "6" "-quiet")
      else
        gif2webp_args=("-lossless" "-quiet")
      fi
      if [[ $KEEP_METADATA -eq 1 ]]; then
        gif2webp_args+=("-metadata" "all")
      else
        gif2webp_args+=("-metadata" "none")
      fi

      if ! gif2webp "${gif2webp_args[@]}" "$src" -o "$tmp"; then
        echo "Failed: $src" >&2
        rm -f "$tmp" >/dev/null 2>&1 || true
        ((failed++)) || true
        continue
      fi
    else
      echo "Skip GIF (install 'gif2webp' via package 'webp' to convert): $src" >&2
      ((skipped++)) || true
      continue
    fi
  else
    if ! cwebp "${cwebp_args[@]}" "$src" -o "$tmp"; then
      echo "Failed: $src" >&2
      rm -f "$tmp" >/dev/null 2>&1 || true
      ((failed++)) || true
      continue
    fi
  fi

  # If WebP is larger, skip by default.
  src_size=$(stat -c '%s' "$src" 2>/dev/null || echo 0)
  tmp_size=$(stat -c '%s' "$tmp" 2>/dev/null || echo 0)

  if [[ $ALLOW_LARGER -eq 0 && $tmp_size -ge $src_size ]]; then
    rm -f "$tmp" >/dev/null 2>&1 || true
    ((skipped++)) || true
    continue
  fi

  mv -f "$tmp" "$out"
  ((converted++)) || true
done

echo "Done. Converted: $converted, Skipped: $skipped, Failed: $failed"

if [[ $failed -ne 0 ]]; then
  exit 3
fi

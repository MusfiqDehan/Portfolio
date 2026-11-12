# musfiqdehan.com - "Systems Blueprint"

The Astro rebuild of Md. Musfiqur Rahaman's portfolio. A static site whose visual
language is an engineering schematic: hairline rules, monospace annotation, a
blueprint grid, and signal colours that behave like status indicators rather than
branding.

The site has one job - make a first-time visitor understand, quickly, that the
same person covers **Full Stack**, **Backend**, **AI**, **DevOps** and **Software
Engineering**. Everything below serves that.

## Commands

```bash
pnpm install
pnpm dev        # local dev server
pnpm build      # static build into dist/ (also renders every OG card)
pnpm preview    # serve the built output
```

Node ≥ 22.12 is required. `sharp` is used at build time only.

## Architecture

```
src/
├─ data/                 Hand-authored source of truth (typed, not a CMS)
│  ├─ site.ts            Identity, contact, nav, socials
│  ├─ roles.ts           The five engineering identities - accent, capabilities, proof
│  ├─ experience.ts      Employers, positions, education
│  ├─ skills.ts          Skill groups, each skill tagged with the roles it serves
│  └─ architecture.ts    Nodes + edges of the hero system diagram
├─ content/              Markdown collections (schema-validated in content.config.ts)
│  ├─ projects/          4 case studies
│  └─ blog/              9 long-form engineering articles
├─ lib/
│  ├─ cover.ts           Generative schematic cover art (see below)
│  ├─ fsm.ts             Zero-dependency typed Finite State Machine kernel + agent registry
│  ├─ llms.ts            /llms.txt and /llms-full.txt builders
│  ├─ machines/          Explicit client state machines (theme, role-lens, diagram, filters, nav, toc, scrambler, viewport)
│  └─ seo.ts             JSON-LD graph builders
├─ components/           Astro components, each with scoped styles
├─ layouts/BaseLayout    Head, nav, footer, scroll-reveal, spotlight, magnetic controls
├─ pages/                Routes, plus /og/[...route].png.ts and rss.xml.ts endpoints
└─ styles/               tokens.css (design tokens) + global.css
```

### The Role Console

`components/RoleConsole.astro` is the centrepiece. Selecting one of the five roles:

1. retints the whole page by setting `data-role` on `<html>` (see `tokens.css`),
2. dispatches a `role:change` event that lights the parts of the architecture
   diagram that role actually owns, and
3. swaps in that role's capabilities, hard proof and stack.

All five panels ship in the HTML, so crawlers and no-JS visitors see everything.

### Category filters

`components/FilterTabs.astro` drives the discipline tabs on Work and Writing. It
renders as tabs and behaves as a single-select radio group (arrow keys included),
matching each card's `data-role` — the same attribute that already drives accent
tinting, so any grid of role-tagged cards is filterable for free.

Cards are hidden client-side, never removed, so the full list stays in the HTML
for crawlers. The control hides itself when JS is unavailable rather than sitting
there inert, and selections are reflected in the URL (`/blog?category=backend`)
so a filtered view is shareable.

### Generative cover art

`lib/cover.ts` renders twelve schematic motifs (`frontier`, `dedupe`, `stream`,
`tenant`, `infra`, `package`, `agent`, `vector`, `mesh`, `fanout`, `device`,
`pool`) from a seeded xorshift PRNG - never `Math.random`, so a cover is
byte-identical across builds.

One geometry function serves two consumers:

- **Inline** (`components/CoverArt.astro`) - real SVG in the page, so it inherits
  CSS custom properties and re-tints instantly on theme or role change.
- **Rasterised** (`pages/og/[...route].png.ts`) - a 1200×630 PNG per route,
  produced at build time with `sharp`. The social preview and the on-page artwork
  are literally the same drawing.

Adding a motif means adding a renderer to `RENDERERS` and its key to `MOTIFS`;
the content schema picks it up automatically.

### SEO

- Per-page `<title>`, description, keywords, canonical (no trailing slash) and
  Open Graph / Twitter cards backed by a real generated image.
- A single JSON-LD `@graph` per page - `Person`, `WebSite`, `ProfilePage`,
  `CollectionPage`, `BlogPosting`, `SoftwareSourceCode`, `BreadcrumbList`,
  `FAQPage` - with stable `@id` anchors so nodes cross-reference each other.
- `sitemap-index.xml` (per-section priority, canonical-matching URLs), `rss.xml`,
  `robots.txt`, and a web manifest with generated icons.
- `llms.txt` (index) and `llms-full.txt` (every case study and article inlined),
  generated from the same collections that render the site so they cannot go
  stale. `llm.txt` is served as a singular alias. See `lib/llms.ts`.
- Exactly one `<h1>` per page; every image carries alt text.

### Theming

Dark ("backlit schematic") is the default; light ("drafting paper") is a full
re-spec, not an inversion. The theme resolves before first paint via an inline
script, so there is no flash. Both respect `prefers-reduced-motion`, which
disables the diagram packets, the marquee and every reveal.

## Content

Adding an article: drop a Markdown file in `src/content/blog/` with the
frontmatter required by `src/content.config.ts` (`motif` and `primaryRole` drive
the artwork and accent). The OG card, RSS entry, sitemap URL and related-post
links all follow automatically.

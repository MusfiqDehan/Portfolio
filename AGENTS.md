## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Client State Machines (`src/lib/fsm.ts` & `src/lib/machines/`)

All interactive client-side state is modeled as explicit, zero-dependency Finite State Machines (FSMs) using `createMachine` in `src/lib/fsm.ts`:

- **`theme`** (`src/lib/machines/theme.ts`): `'dark' | 'light'` (`source: 'clock' | 'user' | 'url'`), defaulting automatically by local clock (06:00-17:59 Day `'light'`, 18:00-05:59 Night `'dark'`), syncing `html[data-theme]`, `<meta name="theme-color">`, `#themeToggle[aria-pressed]`, `localStorage`, and `CustomEvent('theme:change')`.
- **`parallaxStage`** (`src/lib/machines/parallax-stage.ts`): `'booting' | 'active' | 'reduced-motion'` multi-plane 2.5D Day/Night parallax coordinator for `[data-parallax-stage]`, driving reversible scroll & fine-pointer transforms, off-viewport culling, and QA hooks (`?p=`, `?screenshot=1`, `?reducedMotion=1`, `#screenshot-ready`).
- **`roleConsole`** (`src/lib/machines/role-lens.ts`): `'fullstack' | 'backend' | 'ai' | 'devops' | 'software'`, syncing `.role-tab`, `.role-panel`, `html[data-role]`, `?role=<id>` URL deep links, and `CustomEvent('role:change')`.
- **`systemDiagram:<id>`** (`src/lib/machines/system-diagram.ts`): `'idle' | 'previewing' | 'pinned'` inspection state × `focusRole` (`'all' | RoleId`), supporting click/Enter/Space node pinning (`aria-pressed`), arrow-key node navigation, and readout priority resolution (`hoveredNode ?? pinnedNode ?? focusedNode`).
- **`filter:<id>` & `skillMatrix`** (`src/lib/machines/filter-group.ts`): Radio-group filter machines for `/projects`, `/blog` (`?category=<id>`, hide mode), and `/resume` (`?role=<id>`, dim mode) with roving tabindex, live status announcements, and `popstate` support.
- **`navIndicator` & `siteScroll`** (`src/lib/machines/site-nav.ts`): Dock indicator (`'hidden' | 'anchored' | 'tracking'`) and sticky header/scroll progress (`'at-top' | 'stuck'`).
- **`tocScrollspy`** (`src/lib/machines/toc-scrollspy.ts`): `'idle' | 'tracking'` section scrollspy for `/blog/[...slug]` and `/projects/[...slug]` with `aria-current="location"`.
- **`roleScrambler`** (`src/lib/machines/role-scrambler.ts`): `'disabled' | 'holding' | 'scrambling' | 'paused'` character rotator on `#roleSlot`.
- **`codeCopy:<id>`** (`src/lib/machines/code-copy.ts`): `'idle' | 'copied' | 'error'` code block copy button with automatic timeout reset.
- **`viewportEffects`** (`src/lib/machines/viewport-effects.ts`): `'active' | 'reduced-motion'` coordinator for `[data-reveal]`, `[data-spotlight]`, and `[data-magnetic]`.

Every machine automatically projects its current state onto its root element's `data-state` attribute (while preserving existing `.is-*` classes) and registers itself in `window.__PORTFOLIO_MACHINES__` (`Map<string, MachineInstance>`) for runtime inspection and testing.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

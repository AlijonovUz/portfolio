# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

pnpm only (never npm/yarn).

```bash
pnpm dev        # Vite dev server → http://localhost:5173
pnpm build      # tsc -b (type check) + vite build — must pass with zero TS errors
pnpm lint       # oxlint (config: .oxlintrc.json)
pnpm preview    # serve the production build
pnpm trace      # re-trace public/img/silhouette-white.webp → src/data/silhouette.ts (generated, don't hand-edit)
pnpm sfx        # regenerate public/audio/*.mp3 with ffmpeg (needs ffmpeg + libmp3lame)
```

There is no test suite. Verification means `pnpm build`, `pnpm lint`, and checking the animations in a real browser (1440×900 and 375×812). Code that compiles is not proof an animation works — check end states, since background tabs may throttle animations.

## Architecture

Kinetic single-page portfolio: Vite + React 19 + TypeScript, react-router-dom, GSAP + ScrollTrigger, Lenis smooth scroll. No CSS framework or UI kit — all styling is in `src/index.css` with design tokens at the top (single accent: `--violet`). All copy, résumé data (experience, education, skills) and projects live in `src/data/site.ts` and `src/data/works.ts` (real content for Firdavs Normurodov); components should hold only UI labels. Optional `Work` fields (year, duration, challenge, results, gallery) render only when set — don't invent metrics to fill them. The résumé PDF is `public/resume.pdf`.

`docs/BUILD_PROMPT.md` is the full design/motion spec (timings for every intro beat, per-section behaviour). Consult it before changing any animation.

### Scroll / animation plumbing
- `src/lib/scroll.ts` is the Lenis ↔ ScrollTrigger glue. `initScroll()` runs in `main.tsx` **before** React renders (child layout effects run before parent effects, and the intro locks scroll on mount). Lenis is driven by `gsap.ticker`, and `lenis.resize()` is called on every ScrollTrigger refresh — otherwise Lenis keeps a stale scroll limit and `scrollTo()` clamps to the top. Use `scrollToTarget()` / `lockScroll()` rather than touching Lenis or `window.scrollTo` directly.
- **No `<React.StrictMode>`** — its double mount replays the GSAP intro.
- `App.tsx` calls `ScrollTrigger.refresh()` after route changes and window load because images/fonts shift pin positions.
- Home section order: Hero → About (résumé, styled as frames + an inspector panel) → Toggle → Services → Process (all pinned + scrubbed) → Stack → Works → Contact.

### HUD ("Chrome") theming
`components/Chrome.tsx` is the fixed four-corner HUD. Its colour is `body[data-chrome=light|dark]`, set via `setChrome()`. Only *entering* a section sets it; pinned sections set it from `onUpdate` guarded by `self.isActive`; non-pinned sections use `chromeOnEnter()`. `body[data-intro]` (`playing`/`done`) and `body[data-page=work]` also affect the HUD.

### Navigation
`components/Transition.tsx` provides `useGo()` / `<GoLink>`: same-route hash links just scroll; route changes run a violet clip-path wipe, navigate, jump to top, refresh ScrollTrigger. Use these instead of plain `<Link>`. Routes: `/` Home, `/works` → `/#works`, `/works/:slug` case study, `*` → `Work` rendering a 404. Hash deep links skip the intro and are retried in `pages/Home.tsx` until they stick (pin spacers keep changing page height while loading).

### Other helpers
- `lib/draw.ts` — `dashLength()` must be used for stroke-draw animations: strokes use `vector-effect: non-scaling-stroke`, so dasharray is in screen pixels, and raw `getTotalLength()` stops the line part-way.
- `lib/motionblur.ts` — directional blur via an injected SVG `feGaussianBlur` (CSS `blur()` isn't directional).
- `lib/sound.ts` — SFX off by default, persisted in `localStorage('fx-sound')`; `useSound()` is a `useSyncExternalStore` hook. Intro "seen" state is `sessionStorage('intro-seen')`.

## Traps (from real bugs)
1. Create every ScrollTrigger/tween inside `gsap.context()` and revert it in effect cleanup.
2. Never tween the same property from a scrubbed timeline and from event code — animate a wrapper element instead (e.g. Toggle's `.tg-line` vs its children).
3. State that must reverse on scroll-up uses CSS classes, not GSAP inline `autoAlpha`. Fire-once callbacks on scrubbed timelines fire in both directions — derive state from progress and keep it idempotent.
4. Hero blend mode: the name text uses `mix-blend-mode: difference` over the silhouette. Its ancestors must not get transform/opacity/filter/z-index, and `.sil-wrap` must not have a z-index above the text.
5. Pin spacers add pin length + one viewport to the page; compute scroll positions from `.pin-spacer` offsets.
6. Call `ScrollTrigger.refresh()` after layout changes (image loads, Works filter changes).

## Assets
`public/img/` and `public/audio/` are served at runtime. `docs/assets/` is a duplicate asset pack for the build prompt; `docs/screenshots/` are README images. Deploys need an SPA fallback so `/works/:slug` resolves to `index.html`.

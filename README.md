<div align="center">

# Forvexdev

**A kinetic developer portfolio where a design tool comes to life.**<br>
A typed "HELLO." becomes a frame, a pen traces a silhouette, and the name smears in.

<img src="https://img.shields.io/badge/React-19-20232a?style=flat-square&logo=react&logoColor=61dafb" alt="React 19">
<img src="https://img.shields.io/badge/TypeScript-6-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript">
<img src="https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white" alt="Vite">
<img src="https://img.shields.io/badge/GSAP-ScrollTrigger-88ce02?style=flat-square&logo=greensock&logoColor=white" alt="GSAP">
<img src="https://img.shields.io/badge/pnpm-ready-f69220?style=flat-square&logo=pnpm&logoColor=white" alt="pnpm">

<br>

<img src="docs/screenshots/hero.webp" alt="Forvexdev hero: the name in heavy type crossing a black silhouette, text turning white where they overlap" width="100%">

</div>

<br>

> [!NOTE]
> Content is Firdavs Normurodov's real portfolio data (projects, experience, skills, `public/resume.pdf`).

## Quick start

```bash
pnpm install
pnpm dev          # → http://localhost:5173
```

Needs a current Node.js LTS and [pnpm](https://pnpm.io). Other commands: `pnpm build` · `pnpm preview` · `pnpm lint`

## What's inside

| | |
| --- | --- |
| **Intro** | Sound gate → typed "HELLO." → pen-traced silhouette → name reveal (skippable, once per session) |
| **Scroll scenes** | Toggle scene, five "Building …" services, four-step process, all pinned and scrubbed |
| **Works** | Filterable grid and a case-study page for every project |
| **Details** | Command palette (`Ctrl/⌘ K`), page-wipe transitions, hand-drawn underlines, synthesised sound effects |

## Make it yours

| To change | Edit |
| --- | --- |
| Name, role, copy, services, stats, links | `src/data/site.ts` |
| Projects and case studies | `src/data/works.ts` |
| Colours, fonts, spacing | top of `src/index.css` (accent is `--violet`) |
| Silhouette | replace `public/img/silhouette-white.webp`, then `pnpm trace` |
| Project images | `public/img/` and `public/img/details/` |
| Sounds | `pnpm sfx`, or drop your own `.mp3` into `public/audio/` |

## Docs

| | |
| --- | --- |
| [**Build prompt**](docs/BUILD_PROMPT.md) | A prompt that makes an AI coding agent rebuild this site from scratch |
| [**Image prompts**](docs/IMAGE_PROMPTS.md) | Prompts for the silhouette, covers and detail screenshots |
| [**Asset pack**](docs/assets/README.md) | Every image, ready to copy into a new project |

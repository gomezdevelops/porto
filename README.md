# Abin Gomez — Portfolio

A full-stack developer portfolio built with Next.js 15, TypeScript, and a lot of hand-rolled browser graphics. No page builders, no templates. Every interaction on this site is real, typed code that I wrote and can explain.

**Live:** [https://gomez-porto.vercel.app](https://gomez-porto.vercel.app/)

**Stack:** Next.js, React, TypeScript, GSAP, Lenis, three.js

---

## What's in it

This isn't a static one-pager with a few CSS animations bolted on top. It's an actual interactive site, and I wanted the code to prove it:

- **Physics cursor.** A real particle simulation trails the mouse: gravity, drag, edge bounce, and pairwise elastic collisions between particles, capped at 70 so it stays smooth.
- **WebGL hero.** A raw three.js scene sits behind the headline (wireframe icosahedron, two orbiting rings, a point cloud), tilts toward the mouse, and fades out as you scroll past.
- **Hand-written shader.** The playground section has a domain-warped fbm noise fragment shader written from scratch in GLSL, no shader libraries involved.
- **Pathfinding race.** BFS, Dijkstra, and A* all run at once (via `Promise.all`) on the same editable maze grid, and the panel shows you which one actually visited the fewest cells.
- **Live GitHub heatmap.** Fetches real contribution data client-side and draws it to canvas, no mock data.
- **A working terminal.** Command dispatch table, history, tab-complete, and a live call to the GitHub API, all embedded in the page. Try `help`.
- **Snake.** Canvas-based, interpolated movement, sound effects, tracks your best score.
- **Command palette.** Hit `⌘K` for a fuzzy-searchable jump-to-anything menu.
- **A few easter eggs.** Konami code triggers Matrix rain, and there's a console hint that unlocks a developer commentary mode if you find it.
- **`/spiderman`.** A whole second page hiding behind a dangling spider near the contact section: a verlet-rope web-shooter that follows your cursor, a spider that crawls the edge of the screen as you scroll, a wanted poster you can peel back, a physics-based swing simulator, and a small reflex game.

## Tech stack

| | |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Animation | GSAP + ScrollTrigger, Lenis for smooth scroll |
| Graphics | three.js, raw WebGL/GLSL, Canvas 2D |
| Styling | Plain CSS with design tokens, no CSS framework |
| Fonts | Fraunces, Manrope, IBM Plex Mono, Caveat, Bangers |

## Getting started

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build
npm run start   # serve the production build
npm run lint    # eslint
```

## Project structure

```
src/
  app/
    layout.tsx           root layout, fonts
    page.tsx              home page
    globals.css           design system
    spiderman/
      page.tsx              /spiderman route
      spiderman.css         its styles
  components/             one file per feature
    playground/            shader / pathfinder / heatmap panels
    spiderman/              everything on the /spiderman page
  lib/
    data.ts                 site content (projects, skills, terminal commands, etc.)
    bus.ts                   small typed event bus for cross-component triggers
    smoothScroll.ts          Lenis singleton and a scrollTo helper
    webFx.ts                  imperative web-shooter hook for the spiderman page
    useReveal.ts               scroll-reveal hook built on IntersectionObserver
public/
  assets/                  avatar and icon images
```

## Customizing

Most of what you'd want to change lives in a few places:

- **Content.** All the copy (projects, skills, terminal commands, ticker lines) lives in `src/lib/data.ts`.
- **Images.** Swap the files in `public/assets/` for your own, keep the same filenames and everything just works.
- **Colors and fonts.** CSS custom properties at the top of `src/app/globals.css`.

## License

MIT

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Personal blog at https://andq95.github.io, built with Docusaurus 3 (classic preset, TypeScript, React 19).

## Commands

Bun is both the package manager and the runtime; Node is not needed. `bunfig.toml` sets `run.bun = true` so that `docusaurus` and `tsc` run on Bun despite their `node` shebangs. CI installs the Bun version pinned in `packageManager` in `package.json`.

```
bun install         # install (CI uses --frozen-lockfile, so commit bun.lock changes)
bun start           # dev server with live reload
bun run build       # production build into build/ (the only check CI runs)
bun run serve       # serve the production build locally
bun run typecheck   # tsc; not run in CI
bun run clear       # clear the Docusaurus cache
```

Use `bun run build`, not `bun build`, which is Bun's own bundler.

There is no test suite or linter.

## Deployment

- A PR to `main` triggers `test-deploy.yml`, which runs the build.
- Every push to `main`, so also merging that PR, triggers `deploy.yml`, which builds and publishes to GitHub Pages through `actions/deploy-pages`. It can also be started by hand on the Actions page.
- Changes have usually gone through a `dev` → `main` PR.

## Things to know

- `onBrokenLinks: 'throw'` makes any broken internal link fail the build. The docs plugin is off.
- The homepage `src/pages/index.tsx` is the game (`Voyage`) with the same career as plain text below it (`DryLand`). A change in the career needs both `Voyage/story.ts` and `DryLand/career.ts`. The journal there lists the newest blog posts by itself.
- Day and night are the light and dark theme of Docusaurus. The colors are in `src/css/custom.css`; `--dusk` is multiplied with the pixel art, and `--sea` must match the result.
- `static/img/logo.png`, `turtle.ico` (the favicon) and `beach.png` are cut from the turtle and ground sprites, and `social-card.png` is a screenshot of the game.
- Google Analytics (`react-ga4`) is initialized only inside the homepage component, so a visit that lands directly on a blog post does not load it.

## The game

- It is in `src/components/Voyage`. `story.ts` has the texts, `game.ts` the Phaser scene, `route.ts` the path finding, `index.tsx` the card with the buttons. Phaser is loaded with a dynamic import, only on the homepage. It pauses when it is scrolled out of view.
- The art is in `art/` and made with `sprite-factory` (see the `sprite` skill). `static/game/sprites` is generated from it: run `sprite-factory pack` after a change, never edit it by hand.
- The game puts a closed `chest` over each `keepsakes` place of the map, so the map view shows the items but the game hides them.
- Buoys and hidden treasures (sprite `keepsakes`) on `art/ocean.map.json` find their text by `name`, which must be an `id` in `story.ts`.

## Blog posts

- Posts are named `blog/YYYY-MM-DD-name.md`. A post with images gets its own folder, with the images beside the markdown file and linked by relative path (see `blog/2024-06-08-tracking-everywhere.md/`, which is a directory despite its name).
- Front matter uses `slug`, `title`, `authors: [andq]` and `tags`. Authors are defined in `blog/authors.yml`.

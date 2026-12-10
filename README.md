# Monospaced

Website for [monospaced.com](https://monospaced.com).

An [Eleventy](https://www.11ty.dev) site built with the
[Set](https://set.monospaced.com) design system (HTML/SSR route). The previous
site is preserved as a static archive under [src/v1/](src/v1/) and copied
verbatim into the build.

## Structure

- `src/**/*.11ty.ts` — page templates, composed from Set SSR renderers
- `src/_includes/` — layouts: `base.11ty.ts` (head, header, footer, Set root)
  and `note.11ty.ts` (an article)
- `src/_lib/` — helpers shared by templates and the client script
- `src/_data/*.json` and `src/*.11tydata.json` — structured content
- `src/**/content.md` — prose read by templates, rendered with
  `@monospaced/set-markdown`
- `src/notes/*.md` — notes
- `src/styles.css`, `src/scripts/index.js` — site styles and client script
- `src/scripts/graphics/` — the harness for a note's drawn graphic, and the
  drawings (see below)
- `logos/` — client logos for the homepage, sized as a set and inlined by
  the build
- `scripts/adaptive-svg.mjs` — builds an adaptive still from a light and a
  dark image
- `src/v1/` — static v1 archive, passthrough-copied to `/v1/`

## Note graphics

A note can show a drawn graphic in place of the divider under its header.
Add a drawing at `src/scripts/graphics/drawings/<name>.js` (the harness in
`src/scripts/graphics/index.js` documents its shape), then name it in the note's
front matter:

```yaml
graphic:
  name: kitchen-sink
  alt: One sentence on what's in the picture.
ogImage: https://res.cloudinary.com/monospaced/image/upload/…
```

The frame is 1200 by 630, a social card's ratio. For the note's card, save
the image from the canvas, resize it to 1200 by 630, upload it and set
`ogImage` to its URL. Without `ogImage` the note uses the site's own card.
Drawings are stills: a note has no control to pause one that moves.

## Develop

```sh
pnpm install
pnpm dev        # serve with live reload
pnpm build      # build to dist/
pnpm typecheck
pnpm format     # Prettier; format:check to verify only
pnpm lint       # ESLint; lint:fix to fix
pnpm lint:css   # Stylelint; lint:css:fix to fix
```

`pnpm install` also runs `scripts/sync-set.mjs`, which copies the Set token
catalog (`.vscode/set.catalog.css`), the agent skills (`.claude/skills/`) and
`DESIGN.md` into place. They are gitignored: upgrade Set to refresh them rather
than editing them by hand.

It also installs a pre-commit hook (Husky) that formats and fixes the staged
files with lint-staged.

GitHub Actions runs the format check, both linters, the type check and the
build on every pull request and on `master` — see
[ci.yml](.github/workflows/ci.yml).

Deployed on Netlify — see [netlify.toml](netlify.toml).

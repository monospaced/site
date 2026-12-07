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
- `logos/` — client logos for the homepage: the sources, their measurements,
  and `row/`, the sized set the build reads, written by
  `scripts/logo-soup.mjs`
- `scripts/adaptive-svg.mjs` — builds an adaptive still from a light and a
  dark image
- `src/v1/` — static v1 archive, passthrough-copied to `/v1/`

## Develop

```sh
pnpm install
pnpm dev        # serve with live reload
pnpm build      # build to dist/
pnpm typecheck
pnpm lint
pnpm lint:css
```

`pnpm install` also runs `scripts/sync-set.mjs`, which copies the Set token
catalog (`.vscode/set.catalog.css`), the agent skills (`.claude/skills/`) and
`DESIGN.md` into place. They are gitignored: upgrade Set to refresh them rather
than editing them by hand.

Deployed on Netlify — see [netlify.toml](netlify.toml).

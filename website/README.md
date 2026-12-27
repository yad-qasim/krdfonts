# krdfont website

Next.js website, font registry, and API for the Kurdish Font Library.

## Requirements

- Node.js 20.9 or newer
- The repository's top-level `fonts/` directory must exist beside this `website/` directory

## Development

```bash
npm ci
npm run dev
```

The dev and build scripts generate `src/lib/fonts-data.json`, generate per-collection stylesheets in `public/font-css/`, and mirror the top-level font files into `public/fonts/` before starting Next.js. These paths are generated artifacts and are intentionally ignored by git. Production builds additionally validate every font's size, SHA-256 hash, file signature, registry metadata, generated CSS, and source/public mirror consistency.

Open [http://localhost:3000](http://localhost:3000) to view the site.

## Validation

```bash
npm run lint
npm test
npm run build
npm run smoke
npm audit
```

The website uses strict registry validation, nonce-based Content Security Policy headers for HTML pages, standard browser security headers, encoded font paths, and integrity metadata for every font. Dependency lifecycle scripts are disabled through `.npmrc` to reduce supply-chain risk; `npm run` commands that you invoke explicitly still run normally.

## Font CLI

The accompanying zero-dependency CLI lives in `../cli` and is published on npm as [`@yad-qasim/krdfonts`](https://www.npmjs.com/package/@yad-qasim/krdfonts):

```bash
npx @yad-qasim/krdfonts install rudaw-fonts/rudawbold
```

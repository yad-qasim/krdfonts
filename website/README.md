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

The dev and build scripts generate `src/lib/fonts-data.json` and mirror the top-level font files into `public/fonts/` before starting Next.js. Both paths are generated artifacts and are intentionally ignored by git.

Open [http://localhost:3000](http://localhost:3000) to view the site.

## Validation

```bash
npm run lint
npm run build
npm audit
```

## Font CLI

The accompanying zero-dependency CLI lives in `../cli`. Once published, it can be used as `@yadqasim/krdfonts`:

```bash
npx @yadqasim/krdfonts install rudaw-fonts/rudawbold
```

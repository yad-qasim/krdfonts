# @yad-qasim/krdfonts

Kurdish Font Library CLI — Install, remove, and manage Kurdish Unicode fonts locally.

## Install

```bash
npx @yad-qasim/krdfonts install <category>/<font>
```

No global install needed. Just use `npx`.

## Requirements

- Node.js 16 or newer

## Commands

### Install a specific font

```bash
npx @yad-qasim/krdfonts install rudaw-fonts/rudawbold
npx @yad-qasim/krdfonts install rudaw-fonts/rudawregular2
```

Downloads the specific font file and generates `style.css` into your project's fonts directory.

### Install an entire collection

```bash
npx @yad-qasim/krdfonts install rudaw-fonts
```

Downloads all fonts in the collection.

### Remove fonts

```bash
npx @yad-qasim/krdfonts remove rudaw-fonts
```

Removes the font folder and all associated files.

### Initialize

```bash
npx @yad-qasim/krdfonts init
```

Creates the fonts directory in your project. Auto-detects project type:
- **Next.js** → `public/fonts/`
- **Vite** → `public/fonts/`
- **Create React App** → `public/fonts/`
- **Projects with a `src/` directory** → `public/fonts/`
- **Other** → `fonts/`

### List available fonts

```bash
npx @yad-qasim/krdfonts list
```

Shows all available fonts and their install slugs.

## Usage in CSS

After installing a font, load the generated `style.css`. When fonts are installed in `public/fonts/` (Next.js, Vite, and CRA), use the public URL path from your HTML or layout:

```html
<link rel="stylesheet" href="/fonts/rudaw-fonts/style.css" />
```

Then use the font family in CSS:

```css
body {
  font-family: 'rudawbold', sans-serif;
}
```

If your CSS toolchain supports public/absolute `@import` URLs, you can alternatively use `@import url('/fonts/rudaw-fonts/style.css');`. If your project uses the fallback `fonts/` directory instead, adjust the path for your project's structure.

## Security and integrity

The CLI validates the registry schema, requires HTTPS except for local development on `localhost`/`127.0.0.1`, rejects cross-origin redirects, verifies font file signatures, sizes, and SHA-256 hashes, limits response sizes, and writes completed downloads through temporary files. A collection install is staged first so a failed download does not commit a partial collection.

## Environment Variables

- `KRDFONTS_REGISTRY` — Override the font registry URL (default: `https://krdfonts.yadqasim.dev/api/fonts.json`). The URL must end in `/api/fonts.json`; HTTPS is required except for local development.

## License

MIT

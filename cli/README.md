# krdfonts

Kurdish Font Library CLI — Install, remove, and manage Kurdish Unicode fonts locally.

## Install

```bash
npx krdfonts install <category>/<font>
```

No global install needed. Just use `npx`.

## Commands

### Install a specific font

```bash
npx krdfonts install rudaw-fonts/rudawbold
npx krdfonts install rudaw-fonts/rudawregular
```

Downloads the specific font file and generates `style.css` into your project's fonts directory.

### Install an entire collection

```bash
npx krdfonts install rudaw-fonts
```

Downloads all fonts in the collection.

### Remove fonts

```bash
npx krdfonts remove rudaw-fonts
```

Removes the font folder and all associated files.

### Initialize

```bash
npx krdfonts init
```

Creates the fonts directory in your project. Auto-detects project type:
- **Next.js** → `public/fonts/`
- **Vite** → `public/fonts/`
- **Create React App** → `public/fonts/`
- **Other** → `fonts/`

### List available fonts

```bash
npx krdfonts list
```

Shows all available fonts and their install slugs.

## Usage in CSS

After installing a font, import the generated `style.css`:

```css
@import url('./fonts/rudaw-fonts/style.css');

body {
  font-family: 'Rudaw Bold', sans-serif;
}
```

## Environment Variables

- `KRDFONTS_REGISTRY` — Override the font registry URL (default: `https://krdfonts.yadqasim.dev/api/fonts.json`)

## License

MIT

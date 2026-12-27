<div align="center">
  <a href="https://krdfonts.yadqasim.dev">
    <img src=".github/assets/banner.svg" alt="krdfont — Kurdish Unicode Font Library" width="100%" />
  </a>

  <br />

  <a href="https://www.npmjs.com/package/@yad-qasim/krdfonts">
    <img src="https://img.shields.io/npm/v/@yad-qasim/krdfonts?label=npm&color=111111" alt="npm version" />
  </a>
  <a href="https://krdfonts.yadqasim.dev">
    <img src="https://img.shields.io/website?url=https%3A%2F%2Fkrdfonts.yadqasim.dev&label=website&color=111111" alt="website status" />
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/license-MIT-F59E0B" alt="MIT license" />
  </a>
  <a href="cli/package.json">
    <img src="https://img.shields.io/badge/CLI%20dependencies-0-16A34A" alt="zero CLI dependencies" />
  </a>
  <a href="https://nodejs.org">
    <img src="https://img.shields.io/badge/node-%E2%89%A516-339933" alt="Node.js 16 or newer" />
  </a>

  <br /><br />

  <a href="https://krdfonts.yadqasim.dev"><strong>Live Library</strong></a> ·
  <a href="https://www.npmjs.com/package/@yad-qasim/krdfonts"><strong>npm Package</strong></a> ·
  <a href="https://krdfonts.yadqasim.dev/case-study.html"><strong>Technical Case Study</strong></a> ·
  <a href="CONTRIBUTING.md"><strong>Contribute</strong></a>
</div>

<br />

# krdfont

**The missing font registry for Kurdish developers.**

krdfont is an open Kurdish typography platform: browse, preview, download, and programmatically install Kurdish Unicode fonts from one production-ready registry. It combines a fast web library, a zero-dependency npm CLI, and an integrity-verified font API.

- **972 fonts** across **20 curated collections**
- **Sorani, Kurmanji, Arabic, and Persian** Unicode coverage
- **Zero runtime dependencies** in the CLI
- **SHA-256, size, and file-signature verification** for every install
- **Framework agnostic** — works with Next.js, Vite, React, plain HTML, and more
- **Production website** at [krdfonts.yadqasim.dev](https://krdfonts.yadqasim.dev)

<div align="center">
  <a href="https://krdfonts.yadqasim.dev">
    <img src=".github/assets/homepage.png" alt="krdfont web library homepage showing Kurdish font collections" width="92%" />
  </a>
</div>

## Quick start

Install a single font directly into your project:

```bash
npx @yad-qasim/krdfonts install rudaw-fonts/rudawbold
```

Or install an entire collection:

```bash
npx @yad-qasim/krdfonts install rudaw-fonts
```

Then load the generated stylesheet. For framework projects where fonts are installed under `public/fonts/`:

```html
<link rel="stylesheet" href="/fonts/rudaw-fonts/style.css" />
```

```css
body {
  font-family: 'rudawbold', sans-serif;
}
```

That is it. No package installation, no build plugin, no runtime dependency.

## Why krdfont?

| Problem | krdfont answer |
| --- | --- |
| Kurdish fonts are scattered across blogs, archives, and social posts | One centralized, versioned public registry |
| Font files are often untrusted or incorrectly served | SHA-256, size, and font-signature verification before installation |
| Manual installation is repetitive | One `npx` command for a font or an entire collection |
| Every project wires `@font-face` differently | The CLI generates cumulative, ready-to-use `style.css` files |
| RTL font previews are hard to compare | A live browser library with searchable collections and instant previews |
| Font delivery is slow or inconsistent | Static assets, cache-aware delivery, generated CSS, and CDN-backed hosting |

## CLI commands

```bash
# Browse every collection and install target
npx @yad-qasim/krdfonts list

# Install one font
npx @yad-qasim/krdfonts install rudaw-fonts/rudawbold

# Install a complete collection
npx @yad-qasim/krdfonts install rudaw-fonts

# Initialize the correct fonts directory for your project
npx @yad-qasim/krdfonts init

# Remove an installed collection
npx @yad-qasim/krdfonts remove rudaw-fonts
```

The CLI automatically detects common project layouts:

| Project type | Font directory |
| --- | --- |
| Next.js | `public/fonts/` |
| Vite | `public/fonts/` |
| Create React App | `public/fonts/` |
| Projects with `src/` | `public/fonts/` |
| Other projects | `fonts/` |

Full CLI documentation: [cli/README.md](cli/README.md)

## How it works

```mermaid
flowchart LR
    A["npx @yad-qasim/krdfonts"] --> B["Validated registry<br/>/api/fonts.json"]
    B --> C["Hardened font-file redirect"]
    C --> D["Static production font asset"]
    D --> E["SHA-256 + size + signature verification"]
    E --> F["Atomic local install"]
    F --> G["Generated style.css"]
```

The registry does more than serve files. Every font carries integrity metadata, every download is verified before it is committed locally, and collection installs are staged so a failed download does not leave a half-installed collection.

## Platform highlights

- **Modern web library** — browse collections, preview custom Kurdish text, compare fonts, and download files directly.
- **Zero-dependency CLI** — implemented with Node.js built-in modules and packaged at only a few kilobytes.
- **Integrity-first installs** — strict registry validation, size limits, redirect restrictions, hash verification, file-signature validation, and atomic writes.
- **Security-hardened website** — nonce-based Content Security Policy, strict browser headers, safe redirects, exact dependency pinning, and reduced install-time attack surface.
- **Performance-conscious delivery** — static font assets, generated collection CSS, lazy font loading, cache-aware responses, and `font-display: swap`.
- **Accessible experience** — keyboard-friendly controls, labeled inputs, live copy feedback, reduced-motion support, and valid semantic markup.

## Library scale

| Metric | Current production state |
| --- | ---: |
| Font collections | 20 |
| Fonts | 972 |
| CLI integration tests | 22 |
| Generated production artifacts | 1017 |
| CLI external runtime dependencies | 0 |
| Production validation assertions | 7061 |
| Website audit vulnerabilities | 0 |

## API

The public registry is available at:

```text
https://krdfonts.yadqasim.dev/api/fonts.json
```

Useful endpoints:

```text
GET /api/fonts.json
GET /api/css/{collection}
GET /api/font-file/{collection}/{filename}
GET /api/download/{collection}/{filename}
GET /fonts/{collection}/{filename}
```

Responses include validated filenames, formats, weights, styles, file sizes, and SHA-256 hashes.

## Project structure

```text
krdfonts/
├── cli/                 # Zero-dependency npm CLI
│   ├── bin/             # Executable entry point
│   ├── lib/             # Registry, download, install, and CSS logic
│   └── test/            # Integration test suite
├── fonts/               # Canonical source font library
├── website/             # Next.js website, registry, and API
│   ├── scripts/         # Font generation, copying, validation, and smoke tests
│   └── src/             # Application routes, components, and generated data consumers
└── .github/assets/      # Repository presentation assets
```

## Develop locally

### Website

```bash
cd website
npm ci
npm run dev
```

Validation:

```bash
npm run lint
npm test
npm run build
npm run smoke
npm audit
```

### CLI

```bash
cd cli
npm test
npm publish --dry-run --access public
```

Requirements:

- CLI: Node.js 16 or newer
- Website: Node.js 20.9 or newer

## Roadmap

- Font search by character and language coverage
- User-contributed font submissions with review
- Font family metadata enrichment
- Usage analytics for popular collections
- Additional framework integration examples
- Trusted publishing and release automation

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md), open an issue, or submit a pull request.

High-value contributions include Kurdish typography expertise, missing font metadata, accessibility improvements, documentation, tests, and new collection curation.

## Security

The project uses strict registry validation, HTTPS-only remote registry access, redirect restrictions, download-size limits, SHA-256 verification, size verification, font-signature verification, atomic writes, nonce-based CSP, and exact dependency pinning.

Please report vulnerabilities privately through GitHub rather than opening a public issue. See [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © Yad Qasim

---

<div align="center">
  <strong>If krdfont helps Kurdish digital typography, star the repository and share it with a Kurdish developer.</strong>
  <br /><br />
  <a href="https://krdfonts.yadqasim.dev">Website</a> ·
  <a href="https://www.npmjs.com/package/@yad-qasim/krdfonts">npm</a> ·
  <a href="https://yadqasim.dev/projects/krdfonts">Project page</a> ·
  <a href="https://github.com/yad-qasim/krdfonts/issues">Issues</a>
</div>

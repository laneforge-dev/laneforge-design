<p align="center">
  <img src="brand/logo/dark.svg" alt="Laneforge" width="620">
</p>

<p align="center"><strong>The Laneforge design system: tokens, palettes, fonts and brand assets for every Laneforge app.</strong></p>

<p align="center">
  <a href="GUIDELINES.md">Guidelines</a> ·
  <a href="#install">Install</a> ·
  <a href="#whats-inside">What's inside</a> ·
  <a href="#usage">Usage</a> ·
  <a href="#checking">Checking</a> ·
  <a href="#releasing">Releasing</a> ·
  <a href="#license">License</a>
</p>

`@laneforge/design` is the reference for how Laneforge apps look. The desktop app (`laneforge-dev/laneforge`, `desktop/ui`) and the website both use it, and the desktop app mockups set the style. Tokens change **only here**. The package is plain CSS and assets plus a guideline checker, with no build step.

The design rules both products follow (colour roles, typography, themes, motion, focus and keyboard) are in [GUIDELINES.md](GUIDELINES.md). Product-specific rules stay in each product's repo.

## What's inside

| Piece | What you get |
|---|---|
| Tokens | `css/tokens.css`: colors, radii, shadows and font stacks as CSS variables (`--bg`, `--text`, `--accent`, …), plus `@font-face` rules. Every color is `light-dark()`. |
| Palettes | `css/themes.css`: 8 palettes on top of the default Laneforge one, chosen with `data-palette`. |
| Base CSS | `css/base.css`: element defaults for body, headings, links, code and focus rings. |
| Tailwind v4 mapping | `css/tailwind.css`: `@theme inline` onto shadcn names (`bg-background`, `text-muted-foreground`, …) plus a `dark:` variant keyed on `data-resolved-theme`. |
| Fonts | `fonts/<family>/`: JetBrains Mono, Inter, Geist + Geist Mono, IBM Plex Mono, Commit Mono and MesloLGS NF, each with its license. |
| Checker | `lint/`: the `laneforge-guidelines` command. Stylelint plus a Tailwind class scanner that flag hard-coded colours, font stacks and radii, glows and gradients, and slow transitions. See [Checking](#checking). |
| Brand | `brand/`: wordmark, app icon, favicon, avatars and the X banner, as SVG and PNG (dark only). |

## See it

![Laneforge X banner](brand/banner/x-dark.svg)

<table>
  <tr>
    <td width="50%">
      <strong>Nine palettes</strong><br>
      <sub>Laneforge plus Catppuccin, Nord, Gruvbox, Tokyo Night, Solarized and Rosé Pine. Dark values shown.</sub><br><br>
      <img src="docs/palettes.svg" alt="Swatches for each palette: surface, raised, text, muted, accent, good, warn, info">
    </td>
    <td width="50%">
      <strong>Stacked wordmark</strong><br>
      <sub><code>brand/logo/stacked-dark.svg</code>, for square and narrow spaces.</sub><br><br>
      <img src="brand/logo/stacked-dark.svg" alt="Stacked Laneforge wordmark">
    </td>
  </tr>
  <tr>
    <td width="50%">
      <strong>App icon</strong><br>
      <sub><code>brand/icon/</code>: SVG, 400 and 1024 px PNG, and the favicon.</sub><br><br>
      <img src="brand/icon/dark.svg" alt="Laneforge app icon">
    </td>
    <td width="50%">
      <strong>Avatar</strong><br>
      <sub><code>brand/avatar/</code>: two-line and one-line versions for social profiles.</sub><br><br>
      <img src="brand/avatar/dark.svg" alt="Laneforge avatar">
    </td>
  </tr>
</table>

## Install

Consumers **vendor** the files at a release tag with a sync script. The desktop app uses `scripts/sync-design.sh <tag>`, which shallow-clones this repo at the tag and copies `css/` and `fonts/` into the app. Never point a consumer at a local path.

The repo is public, so no token is needed. A git dependency works too. Write this into `package.json` by hand, then run `pnpm install`:

```json
"@laneforge/design": "github:laneforge-dev/laneforge-design#v0.3.1"
```

Avoid `pnpm add github:…#tag`: pnpm 10 drops the tag from `package.json`.

## Usage

For Tailwind v4 consumers (the paths assume the git dependency; with a vendored copy, import the copied files):

```css
@import "tailwindcss";
@import "@laneforge/design/css/index.css";     /* tokens + themes + base */
@import "@laneforge/design/css/tailwind.css";  /* shadcn names + dark: variant */
```

Without Tailwind, import `css/index.css` alone, or pick `css/tokens.css`, `css/themes.css` and `css/base.css` one by one.

Set the resolved theme, and optionally a palette, on `<html>`:

```html
<html data-resolved-theme="dark" data-palette="nord" style="color-scheme: dark">
```

- `color-scheme` makes `light-dark()` pick the light or dark value.
- `data-resolved-theme` drives Tailwind's `dark:` variant.
- `data-palette` is one of `catppuccin-mocha`, `catppuccin-macchiato`, `catppuccin-frappe`, `nord`, `gruvbox`, `tokyo-night`, `solarized`, `rose-pine`. Leave it out for the default Laneforge palette.

Assets resolve by path, e.g. `@laneforge/design/brand/logo/dark.svg` or `@laneforge/design/fonts/inter/variable.woff2`. shadcn components are **not** shared; each consumer keeps its own.

## Checking

`laneforge-guidelines` checks a product's code against [GUIDELINES.md](GUIDELINES.md#checking) and exits 1 on findings. Add the package as a git dependency (above; a devDependency is enough when the CSS is vendored), then add a script and run it in CI:

```json
"scripts": { "check:guidelines": "laneforge-guidelines src --ignore 'src/styles/tokens.css'" }
```

```bash
pnpm exec laneforge-guidelines src
```

- Arguments are files, directories or globs. Directories are scanned for CSS, HTML-like (`.html`, `.astro`, `.vue`, `.svelte`) and script (`.ts`, `.tsx`, `.js`, `.jsx`, `.mdx`, …) files.
- `--ignore <glob>` (repeatable) skips vendored token copies, mockups and generated code. `node_modules`, `dist`, `build`, `coverage`, `.astro` and `target` are always skipped.
- Silence one finding with `guidelines-ignore: <reason>` in a comment on the same line or the line above; skip a file with `guidelines-ignore-file: <reason>`. `stylelint-disable` comments do not count.
- Needs Node 22.22+ or 24.15+. Stylelint and postcss-html come with the package; consumers install nothing else.

The rules and the guideline each one enforces are listed under [Checking in GUIDELINES.md](GUIDELINES.md#checking).

## Repository layout

| Path | Contents |
|---|---|
| `css/` | `tokens.css`, `themes.css`, `base.css`, `index.css`, `tailwind.css` |
| `fonts/<family>/` | `jetbrains-mono`, `inter`, `geist`, `ibm-plex-mono`, `commit-mono`, `meslo`: font files + license. `tokens.css` loads them as `../fonts/<family>/…` |
| `brand/logo/` | `dark.svg` (wordmark), `stacked-dark.svg` |
| `brand/icon/` | `dark.svg`, `dark-400.png`, `dark-1024.png`, `favicon.svg` |
| `brand/avatar/` | `dark.svg`, `1line-dark.svg`, each with `-400.png` and `-1024.png` |
| `brand/banner/` | `x-dark.svg`, `x-dark.png` (X header, 1500×500) |
| `lint/` | `cli.mjs` (the `laneforge-guidelines` bin), `check.mjs`, `stylelint.config.mjs`, `tailwind.mjs` |
| `GUIDELINES.md` | Cross-product design guidelines, not part of the package. |
| `docs/` | README images, not part of the package. Rebuild `palettes.svg` with `python3 scripts/palettes-svg.py` after palette changes. |
| `test/` | Checker tests (`rtk pnpm test`) with good and bad samples in `test/fixtures/`. Not part of the package. |
| `.github/workflows/ci.yml` | CI: checker tests, the checker on `css/` (token files excluded), `pnpm pack --dry-run`. |
| `scripts/` | Maintenance helpers, not part of the package. `sh scripts/brand-png.sh` regenerates every `brand/` PNG from its SVG (macOS). |

Sync scripts depend on this layout and on the relative font URLs, so moving or renaming a file is a major bump.

## Releasing

1. Edit the CSS, assets or checker. For checker changes run `rtk pnpm test` and `rtk pnpm run check:css`.
2. Bump `version` in `package.json`: patch for a value tweak, minor for a new token, palette, asset or check, major for a renamed or removed token or path.
3. Commit, then tag and push:

```bash
git tag vX.Y.Z
```

```bash
git push origin main --tags
```

4. Re-sync each consumer to the new tag.

README, `GUIDELINES.md` and `docs/` changes need no release.

## License

[Apache-2.0](LICENSE) covers this repository: the CSS, the docs and the files in `brand/`.

- `fonts/` keeps its own licenses: SIL OFL 1.1 for Inter, Geist, IBM Plex Mono, JetBrains Mono and Commit Mono (`fonts/<family>/OFL.txt`); MesloLGS NF per `fonts/meslo/LICENSE.txt` and `fonts/meslo/Nerd-Fonts-LICENSE.txt`.
- Apache-2.0 grants no trademark rights (section 6). "Laneforge" and the Laneforge logo remain trademarks: use them to refer to Laneforge, not to brand your own product.

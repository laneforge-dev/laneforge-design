# Laneforge design guidelines

The cross-product rules for how Laneforge apps look and behave. The desktop app and the website both follow them. Each product adds its own rules (component libraries, page structure, copy) in its own repo and links here instead of repeating these.

## Source of truth

- Tokens, palettes, fonts and brand assets live in this package (`css/`, `fonts/`, `brand/`). Guidelines live in this file. Change both **only here**; consumers never copy, fork or override token values.
- The visual reference is the set of desktop app mockups in `laneforge-dev/laneforge` under `docs/mockups/`: static HTML pages with an `index.html` catalog, built on snapshots of these tokens (this package wins where they differ). They show the app shell, cards, lists, controls, overlays and forms. When a rule here leaves room, match the mockups.
- A product that needs a new colour, radius or font proposes a token here first.

## Colour roles

Use colours by role, never by hue:

| Role | Tokens | Use for |
|---|---|---|
| Accent | `--accent`, `--accent-soft`, `--accent-ink`, `--on-accent`, `--focus-ring` | Focus, selection, and the one thing waiting for the user or to act on. |
| Warn | `--warn`, `--warn-soft`, `--on-warn` | Errors, conflicts and destructive actions. |
| Good | `--good`, `--good-soft` | Healthy, running and successful states. |
| Info | `--info` | Neutral information and links that are not the main action. |
| Neutrals | `--bg`, `--surface`, `--surface-raised`, `--surface-soft`, `--text`, `--muted`, `--faint`, `--line`, `--line-strong` | Everything else. |

- `*-soft` tokens are for backgrounds and washes behind the role colour; `on-*` tokens are for text on a solid fill.
- Keep the accent scarce: if everything is orange, nothing stands out.
- Never signal state by colour alone; pair it with text, an icon or a shape.

## Surfaces and depth

- No glows, glossy effects, neon or decorative gradients.
- Depth comes from surface steps (`--bg` → `--surface` → `--surface-raised`) and 1px `--line` borders. `--shadow` is for floating overlays only (menus, dialogs, popovers).
- Radii are tight: `--r-sm`, `--r-md`, `--r-lg`. Spacing uses the `--space-*` scale.
- Use tokens (or their Tailwind names from `css/tailwind.css`) for colours, radii, spacing, shadows and font stacks. Never hard-code a hex value, pixel radius or font family in a component.

## Typography

- `--font-ui` for interface and body text. `--font-code` for paths, IDs, commands, costs, numbers that line up, and code.
- Users can change both fonts (`data-ui-font`, `data-code-font`), so always go through the variables, never a family name.
- Syntax highlighting uses the `--syntax-*` tokens.

## Light, dark and palettes

- Every colour is `light-dark()`. Set `color-scheme` and `data-resolved-theme` on `<html>`; a product may limit itself to one mode, but its components must still work in both.
- Palettes (`data-palette`) restyle every token. A screen must stay legible and keep its colour roles in all palettes, so never assume the default Laneforge values.
- Brand assets in `brand/` are dark only for now.

## Motion

- At most one restrained standout animation per screen or page. None in forms or settings.
- State changes (hover, open, rotate) use short, simple transitions, around 150 ms.
- Respect `prefers-reduced-motion`; `css/base.css` turns off all transitions and animations under it. Never override that.

## Layout, focus and keyboard

- Follow the Apple Human Interface Guidelines foundations for layout, typography, focus and keyboard navigation.
- Keep the `:focus-visible` ring from `css/base.css` (2px `--focus-ring`). Never remove an outline without an equal replacement.
- Every action works with the keyboard, in a sensible tab order. Dialogs trap focus and close on Escape.
- Interactive targets have a consistent height across a row (36px controls by default).

## Content

- Placeholders must not resemble real values (no fake paths, names, keys or amounts that could be mistaken for data).

## Checking

`laneforge-guidelines` (shipped in this package under `lint/`) checks code against the rules above. Every product runs it in CI. It uses Stylelint for CSS and for `<style>` blocks and `style=""` attributes in `.html`/`.astro`/`.vue`/`.svelte`, plus a Tailwind class scanner for `.ts`/`.tsx`/`.js`/`.jsx`/`.mdx`/HTML-like files and `@apply` lines.

| Check | Guideline | Flags |
|---|---|---|
| `colour` | Colour roles; use tokens | Hex, named colours, `rgb()`/`hsl()`/`hwb()`/`lab()`/`lch()`/`oklab()`/`oklch()`/`color()`; Tailwind arbitrary colours (`bg-[#…]`, `[color:…]`, `shadow-[…#…]`) and palette colours (`bg-red-500`, `text-white`, `bg-black`). `transparent`, `currentColor` and `color-mix()` over tokens are fine. |
| `font` | Typography; always go through the variables | `font-family` / `font` without `var()`; Tailwind `font-[…]` and `[font-family:…]` naming a family. |
| `radius` | Surfaces and depth; radii are tokens | Non-zero lengths in `border-*-radius` without `var()` (`%` and pill values ≥ 999px are fine); Tailwind `rounded-*-[6px]`. |
| `gloss` | No glows, glossy effects or decorative gradients | `text-shadow`, `filter: drop-shadow()`, `*-gradient()`; Tailwind `drop-shadow-*`, `text-shadow-*`, `bg-linear/radial/conic-*`, `bg-gradient-to-*`, gradients in arbitrary values. |
| `motion` | Motion; short state changes | `transition` / `transition-duration` above 300ms; Tailwind `duration-*` above 300. Animations are not checked (one standout per screen is allowed). |
| `ignore` | — | A `guidelines-ignore` comment without a reason. |

Run it from a product with `pnpm exec laneforge-guidelines [--ignore <glob>]... <file|dir|glob>...`. It exits 1 on findings and 2 when no file matched.

When a rule must be broken, say why, next to the code:

- `guidelines-ignore: <reason>` in a comment on the same line or the line above silences that line (`/* … */`, `// …`, `{/* … */}`, `<!-- … -->`).
- `guidelines-ignore-file: <reason>` anywhere in a file skips the whole file.
- `--ignore <glob>` skips files that are not the product's own code: vendored token copies, mockups, generated code. `node_modules`, `dist`, `build`, `coverage`, `.astro` and `target` are always skipped.

`stylelint-disable` comments are ignored on purpose; `grep -rn guidelines-ignore` lists every exception. Prefer proposing a token here over an ignore.

## Agent skills

- Use `apple-design` for every screen or page, review and design decision, when installed.
- Use `frontend-design` for component implementation, when installed.

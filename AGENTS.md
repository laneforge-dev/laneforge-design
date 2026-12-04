# laneforge-design

`@laneforge/design`: shared tokens, palettes, base CSS, Tailwind v4 mapping, fonts, brand assets, and the `laneforge-guidelines` checker (`lint/`, Node + Stylelint). No build step. See `README.md` for layout and usage.

## Rules

- `GUIDELINES.md` is the single source of the cross-product design guidelines. Consumers link to it (`blob/main`) and keep only product-specific rules; never duplicate its rules in a consumer.
- Tokens change **only here**. Consumers (desktop UI, website) never fork or override token values locally.
- Every change gets a semver bump in `package.json` **and** a git tag `vX.Y.Z` pushed to origin. Patch = value tweak, minor = new token/palette/asset, major = renamed/removed token or path. README, `GUIDELINES.md`, `docs/` and `scripts/` changes need no release.
- After palette changes run `python3 scripts/palettes-svg.py` to refresh `docs/palettes.svg` (README swatches).
- After editing a `brand/` SVG run `sh scripts/brand-png.sh` (macOS) so the PNGs never drift from the SVGs. The anvil mark is centered optically (mass centroid) over text in the stacked logo.
- Consumers vendor the files at a tag via a sync script (desktop: `scripts/sync-design.sh <tag>`), never a local path. Keep the layout stable: `css/`, `fonts/<family>/` (kebab-case family, short lowercase file names + its license), `brand/<logo|icon|avatar|banner>/` (names like `dark.svg`, `dark-400.png`).
- Public repo, Apache-2.0. `fonts/` keeps its own licenses; never add fonts without their license file. No secrets, no unreleased product details.
- `css/tailwind.css` must never `@import "tailwindcss"`; consumers do that.
- Font URLs in `css/tokens.css` stay relative to the package (`../fonts/<family>/…`).
- Keep `exports` / `files` in `package.json` in sync with new top-level folders. Verify with `rtk pnpm pack --dry-run`.
- shadcn components are not shared; they live in each consumer.
- Every new or changed guideline in `GUIDELINES.md` gets a check in `lint/` where feasible (Stylelint rule in `lint/stylelint.config.mjs` or a pattern in `lint/tailwind.mjs`), a good and a bad fixture in `test/fixtures/`, and a row in the "Checking" table. Keep false positives near zero: dry-run the checker on the desktop UI and website `src/` before releasing. Run `rtk pnpm test` and `rtk pnpm run check:css`; CI runs both plus `pnpm pack --dry-run`. A checker change that flags code which passed before is a minor bump.

## House rules

- Prefix external commands with `rtk` (e.g. `rtk git status`, `rtk pnpm pack --dry-run`).
- pnpm only. No npm/yarn.
- Terse output: answer first, no filler.
- Plan before larger edits; get approval first.

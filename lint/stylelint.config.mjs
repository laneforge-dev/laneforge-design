// Stylelint config behind `laneforge-guidelines` for CSS and for <style> blocks and
// style="" attributes in HTML-like files. Each rule maps to a section of GUIDELINES.md.
// Run it through the CLI (lint/cli.mjs): the CLI applies `guidelines-ignore:` comments
// and ignores `stylelint-disable` comments.
import postcssHtml from "postcss-html";

const keywords = "inherit|initial|unset|revert|revert-layer";

// A length other than 0 or a pill value (999px and up), in a value without var().
const hardRadius =
  "/^(?!.*var\\().*(?<![\\w.-])(?!0+(?:\\.0+)?(?:px|rem|em)?(?![\\w.]))(?!9{3,}\\d*px)\\d*\\.?\\d+(?:px|rem|em|pt|pc|cm|mm|in|vh|vw|vmin|vmax|ch|ex)(?![\\w-])/";

// Durations above 300ms: 301ms+, or seconds above 0.3s.
const slowDuration =
  "/(?<![\\w.-])(?:(?:30[1-9]|3[1-9]\\d|[4-9]\\d\\d|[1-9]\\d{3,})(?:\\.\\d+)?ms|(?:[1-9]\\d*(?:\\.\\d+)?|0?\\.(?:3\\d*[1-9]\\d*|[4-9]\\d*))s)(?![\\w-])/";

export const colorFunctions = ["rgb", "rgba", "hsl", "hsla", "hwb", "lab", "lch", "oklab", "oklch", "color"];
export const gradientFunctions = [
  "linear-gradient",
  "radial-gradient",
  "conic-gradient",
  "repeating-linear-gradient",
  "repeating-radial-gradient",
  "repeating-conic-gradient",
  "-webkit-linear-gradient",
  "-webkit-radial-gradient",
  "-webkit-gradient",
];

export const radiusProperty = /^border(?:-(?:top|bottom)-(?:left|right)|-(?:start|end)-(?:start|end))?-radius$/;

export default {
  rules: {
    "color-no-hex": true,
    "color-named": "never",
    "function-disallowed-list": [...colorFunctions, ...gradientFunctions],
    "property-disallowed-list": ["text-shadow", "-webkit-text-shadow"],
    "declaration-property-value-disallowed-list": {
      "/^(?:-webkit-)?filter$/": ["/drop-shadow\\(/"],
      "font-family": [`/^(?!\\s*var\\()(?!\\s*(?:${keywords})\\s*$).+/`],
      font: [`/^(?!.*var\\()(?!\\s*(?:${keywords}|caption|icon|menu|message-box|small-caption|status-bar)\\s*$).+/`],
      [radiusProperty.toString()]: [hardRadius],
      "/^transition(?:-duration)?$/": [slowDuration],
    },
  },
  overrides: [
    {
      files: ["**/*.{html,htm,astro,vue,svelte}"],
      customSyntax: postcssHtml,
    },
  ],
};

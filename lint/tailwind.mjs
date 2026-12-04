// Tailwind class scanner behind `laneforge-guidelines`. It reads raw file text, so it
// finds utilities in className strings, cn()/cva() calls, class="" attributes and @apply.

const namedColors = new Set(
  (
    "aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown " +
    "burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan " +
    "darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred " +
    "darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink " +
    "deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold " +
    "goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush " +
    "lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey " +
    "lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime " +
    "limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen " +
    "mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin " +
    "navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise " +
    "palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue " +
    "saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow " +
    "springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen"
  ).split(" "),
);

const colorPrefixes =
  "bg|text|border(?:-[xytrblse])?|ring(?:-offset)?|inset-ring|outline|fill|stroke|decoration|divide|placeholder|caret|accent|shadow|inset-shadow|drop-shadow|text-shadow|from|via|to";
const palette =
  "slate|gray|zinc|neutral|stone|taupe|mauve|mist|olive|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";

// Left edge of a class: not preceded by a word char or dash. Right edge: whitespace,
// a quote, or punctuation that ends a class list; never `(` or `:` (CSS, variants).
const L = "(?<![\\w-])";
const R = "(?=$|[\\s\"'`;,{}\\])\\\\])";

const colorLiteral = /#[0-9a-f]{3,8}(?![\w-])|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i;

/** @type {{ id: string, re: RegExp, check?: (m: RegExpExecArray) => string | null }[]} */
const checks = [
  {
    // Any arbitrary value: bg-[#fff], shadow-[0_0_8px_rgb(0_0_0)], bg-[linear-gradient(..)].
    id: "arbitrary",
    re: new RegExp(`${L}!?([a-z][\\w-]*)-\\[([^\\]\\s]+)\\](?:\\/[\\w.\\[\\]%-]+)?!?${R}`, "gi"),
    check: ([, utility, value]) => {
      if (/gradient\(/i.test(value)) return ["gloss", `Gradient in arbitrary value "${utility}-[…]". No decorative gradients.`];
      if (/drop-shadow\(/i.test(value)) return ["gloss", `drop-shadow in arbitrary value "${utility}-[…]". No glows.`];
      if (colorLiteral.test(value)) return ["colour", `Hard-coded colour in "${utility}-[${value}]". Use a colour token.`];
      const bare = value.replace(/^color:/, "").toLowerCase();
      if (new RegExp(`^(?:${colorPrefixes})$`).test(utility) && namedColors.has(bare))
        return ["colour", `Named colour in "${utility}-[${value}]". Use a colour token.`];
      if (/^rounded(?:-(?:[trblxyse]|tl|tr|bl|br|ss|se|es|ee))?$/.test(utility) && isHardRadius(value))
        return ["radius", `Hard-coded radius "${utility}-[${value}]". Use rounded-sm/md/lg/xl or var(--r-*).`];
      if (utility === "font" && !/^(?:\d+|var\(.*\)|--[\w-]+|(?:weight|number):.*)$/.test(value))
        return ["font", `Hard-coded font family "font-[${value}]". Use font-sans/font-mono or var(--font-ui/--font-code).`];
      if (utility === "duration") {
        const ms = toMs(value);
        if (ms !== null && ms > 300) return ["motion", `Transition of ${ms}ms in "duration-[${value}]". Keep state changes around 150ms, at most 300ms.`];
      }
      return null;
    },
  },
  {
    // Arbitrary properties: [color:#fff], [text-shadow:..], [font-family:Inter].
    id: "property",
    re: new RegExp(`${L}!?\\[([a-z-]+):([^\\]\\s]+)\\]!?${R}`, "gi"),
    check: ([, prop, value]) => {
      prop = prop.toLowerCase();
      if (prop === "text-shadow") return ["gloss", `Arbitrary text-shadow. No glows.`];
      if (/gradient\(/i.test(value)) return ["gloss", `Gradient in [${prop}:…]. No decorative gradients.`];
      if (/drop-shadow\(/i.test(value)) return ["gloss", `drop-shadow in [${prop}:…]. No glows.`];
      if (colorLiteral.test(value) || namedColors.has(value.toLowerCase()))
        return ["colour", `Hard-coded colour in [${prop}:${value}]. Use a colour token.`];
      if (prop === "font-family" && !/^var\(/.test(value)) return ["font", `Hard-coded font family in [${prop}:…]. Use var(--font-ui/--font-code).`];
      if (/radius$/.test(prop) && isHardRadius(value)) return ["radius", `Hard-coded radius in [${prop}:${value}]. Use var(--r-*).`];
      return null;
    },
  },
  {
    id: "palette",
    re: new RegExp(`${L}!?((?:${colorPrefixes})-(?:white|black|(?:${palette})-(?:50|[1-9]00|950)))(?:\\/[\\w.\\[\\]%-]+)?!?${R}`, "g"),
    check: ([, cls]) => ["colour", `Tailwind palette colour "${cls}". Use a token colour (bg-surface, text-muted-foreground, …).`],
  },
  {
    id: "effect",
    re: new RegExp(
      `${L}!?((?:drop-shadow|text-shadow|bg-(?:linear|radial|conic))(?:-[\\w./-]+)?(?:-\\[[^\\]\\s]+\\])?(?:\\/[\\w.%-]+)?|bg-gradient-to-[a-z]+)!?${R}`,
      "g",
    ),
    check: ([, cls]) => {
      if (/^(?:drop|text)-shadow-none$/.test(cls)) return null;
      return /^bg-/.test(cls)
        ? ["gloss", `Gradient utility "${cls}". No decorative gradients.`]
        : ["gloss", `Shadow utility "${cls}". No glows; depth comes from surfaces and borders.`];
    },
  },
  {
    id: "duration",
    re: new RegExp(`${L}!?duration-(\\d+)!?${R}`, "g"),
    check: ([, n]) => (Number(n) > 300 ? ["motion", `Transition of ${n}ms in "duration-${n}". Keep state changes around 150ms, at most 300ms.`] : null),
  },
];

function isHardRadius(value) {
  if (/var\(|^--|^\(/.test(value)) return false;
  return value
    .split(/[_\s/,]+/)
    .some((part) => {
      const m = /^(\d*\.?\d+)(px|rem|em|pt|vh|vw|ch|ex)$/.exec(part);
      if (!m) return false;
      const n = Number(m[1]);
      return n !== 0 && !(m[2] === "px" && n >= 999);
    });
}

function toMs(value) {
  const m = /^(\d*\.?\d+)(ms|s)$/.exec(value);
  if (!m) return null;
  return m[2] === "s" ? Number(m[1]) * 1000 : Number(m[1]);
}

/**
 * Scan text for Tailwind utilities that break the guidelines.
 * @param {string} text
 * @param {{ applyOnly?: boolean }} [options] applyOnly: only look at @apply lines (CSS files).
 * @returns {{ line: number, column: number, rule: string, message: string }[]}
 */
export function scanClasses(text, { applyOnly = false } = {}) {
  const problems = [];
  const lines = text.split("\n");
  lines.forEach((lineText, i) => {
    if (applyOnly && !/@apply\b/.test(lineText)) return;
    const seen = new Set();
    for (const { re, check } of checks) {
      re.lastIndex = 0;
      for (let m; (m = re.exec(lineText)); ) {
        const hit = check(m);
        if (!hit || seen.has(m.index)) continue;
        seen.add(m.index);
        problems.push({ line: i + 1, column: m.index + 1, rule: hit[0], message: hit[1] });
      }
    }
  });
  return problems.sort((a, b) => a.line - b.line || a.column - b.column);
}

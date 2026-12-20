// Everything visual must come from the base tokens (DESIGN.md). This
// rejects the ways around them: sizes outside text-display / title / body /
// caption, any radius (everything is square), removed color tokens, Tailwind
// palette colors, color literals, inline styles, raw font sizes, arbitrary
// values and stray durations. Page code (outside registry/zyx/components)
// also may not draw layer-2 surfaces.
import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const scanned = ["app", "components", "lib", "registry/zyx"];
const skippedDirs = new Set([
  "node_modules",
  ".next",
  "out",
  "public",
  ".turbo",
  "fonts",
]);

// Files that render content rather than chrome, each with its reason. A
// rule is waived only for the file named here, never for a directory.
const exempt = {
  // The stylesheet defines the tokens themselves.
  "registry/zyx/styles/globals.css": "all",
  // Open Graph images render through Satori, which takes inline styles and
  // literal colors, not Tailwind classes or CSS variables.
  "registry/zyx/components/og-image.tsx": "all",
  "app/opengraph-image.tsx": "all",
  // theme-color is a <meta> value the browser reads before any stylesheet,
  // so it can name no CSS variable: the page's background, written out.
  "registry/zyx/task/layout.tsx": ["color literal"],
  "app/layout.tsx": ["color literal"],
  // The page canvas draws each block as a framed card on a dot grid: the one
  // page surface where a frame is allowed (DESIGN.md, Layers). No shadow.
  // Blocks sit where the layout puts them, and the grid follows pan and zoom,
  // so positions and the grid are inline styles.
  "registry/zyx/components/page-canvas.tsx": [
    "frame on a page (use spacing or border-t / border-b)",
    "inline style",
  ],
  // A picture keeps its own proportion (page SPEC, Pictures): one taller
  // than the height cap takes a width computed from its size, inline.
  "registry/zyx/components/page-blocks.tsx": ["inline style"],
  // A window's viewer opens at its content's ratio, no taller than 70% of
  // the viewport: the width cap comes from the image's size, inline.
  "registry/zyx/components/ui/window.tsx": ["inline style"],
  // The GitHub contribution grid is data: one character per day, laid out by
  // inline grid columns and set at the size that makes a week one column.
  "registry/zyx/components/status.tsx": [
    "inline style",
    "arbitrary value",
    "raw font size",
  ],
  // ASCII redraws a picture in its own colors on a canvas, and its shader
  // and gradients take color values at runtime.
  "registry/zyx/components/ascii.tsx": ["color literal", "inline style"],
  // Glyph charts color each cell by its value (color-mix of the data hues)
  // and measure a cell with an off-screen probe.
  "registry/zyx/components/glyph-chart.tsx": ["inline style"],
  // Brand marks keep their owners' colors and optical sizes: Google's G is
  // four fixed colors, and each mark is sized by eye to match the others.
  "registry/zyx/components/sign-in-button.tsx": [
    "arbitrary value",
    "color literal",
  ],
  // The corner tip opens a floating menu, a layer-2 surface like a popover,
  // so it takes the window shadow and edge the ui/ overlays use.
  "registry/zyx/components/corner-tip.tsx": [
    "shadow on a page",
    "frame on a page (use spacing or border-t / border-b)",
  ],
  // The diagram runtime draws SVG in a sandboxed page that has no stylesheet
  // of ours: its inks are content (the kind of each device), set as literals,
  // and its type sizes are the body and caption sizes as SVG numbers.
  "registry/zyx/canvas/draw.ts": ["color literal", "raw font size"],
  // The agent docs are prose: "rounded" there is a word, not a class.
  "lib/agent-docs.ts": [
    "radius (use rounded-window, rounded-control, rounded-inner, rounded-tile or rounded-full)",
  ],
};

const palette =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white";
const colorUtilities =
  "bg|text|border|ring|outline|fill|stroke|from|via|to|decoration|divide|placeholder|caret|accent|shadow";

const classRules = [
  {
    name: "size outside the scale",
    regex: /\btext-(?:xs|sm|base|lg|xl|[2-9]xl)\b/g,
  },
  // Arbitrary values such as rounded-[10px]; arbitrary variants such as
  // data-[state=open]: or group-data-[state=open]/name: end in ":" or "/"
  // and stay allowed. transition-[...] only names which properties animate
  // (the timing still comes from duration-state / duration-overlay), so it
  // stays allowed too.
  {
    name: "arbitrary value",
    regex: /(?<![\w-])-?(?!transition-\[)[a-z][\w-]*-\[[^\]\s]+\](?![:/\]])/g,
  },
  // One corner radius (DESIGN.md, Corners): control on every box, inner for
  // a row inside a window (control less the window's 4px padding) and the
  // checkbox, tile for a box 4px inside an inner one, full for pills, or
  // none to clear a library's radius.
  {
    name: "radius (use rounded-window, rounded-control, rounded-inner, rounded-tile or rounded-full)",
    regex:
      /\brounded(?:-(?:t|b|l|r|s|e|tl|tr|bl|br|ss|se|es|ee))?(?!-(?:none|inner|control|window|tile|full)\b)(?:-[\w-]+)?(?![\w-])/g,
  },
  {
    name: "palette color",
    regex: new RegExp(`\\b(?:${colorUtilities})-(?:${palette})\\b`, "g"),
  },
  // secondary, accent, card and popover duplicated other colors, charts use
  // the existing colors, and there is no sidebar in the two-layer model.
  {
    name: "removed color token",
    regex:
      /(?:\b(?:bg|text|border|ring|outline|fill|stroke|from|via|to|divide|shadow|decoration|placeholder|caret)-|--color-|var\(--)(?:secondary|accent|card|popover|sidebar|chart)(?![\w])(?:-[\w-]+)?/g,
  },
  // Motion is duration-state and duration-overlay (DESIGN.md, Motion);
  // page entrances use tw-animate-css, whose own durations stay allowed.
  { name: "stray duration", regex: /(?<![\w-])(?:duration|delay)-\d+\b/g },
];

const sourceRules = [
  {
    name: "color literal",
    regex: /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab)\(/g,
  },
  { name: "inline style", regex: /\bstyle=\{/g },
  {
    name: "radius literal (use a radius token)",
    regex: /\bborder-radius\s*:(?!\s*(?:0\b|inherit\b|var\(--radius))/g,
  },
  // CSS may only name the scale: font-size: var(--text-body).
  {
    name: "raw font size",
    regex:
      /\bfont-size\s*:(?!\s*var\(--text-(?:display|headline|title|body|caption)\))|\bfontSize\b/g,
  },
];

// Layer 1 (the page) groups by spacing and dividers only.
const pageRules = [
  { name: "shadow on a page", regex: /(?<![\w-])shadow(?:-[\w/]+)?(?![\w-])/g },
  {
    name: "frame on a page (use spacing or border-t / border-b)",
    regex: /(?<![\w-])border(?:-[xy])?(?![\w-])/g,
  },
];

const componentRoot = "registry/zyx/components/ui/";

async function* files(dir) {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  for (const entry of entries) {
    if (skippedDirs.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* files(path);
    else if (/\.(tsx?|css)$/.test(entry.name) && !entry.name.endsWith(".d.ts"))
      yield path;
  }
}

let failures = 0;
for (const dir of scanned) {
  for await (const path of files(join(root, dir))) {
    const file = relative(root, path);
    const waived = exempt[file];
    if (waived === "all") continue;
    const isComponent = file.startsWith(componentRoot);
    const rules = [
      ...classRules,
      ...sourceRules,
      ...(isComponent || !file.endsWith(".tsx") ? [] : pageRules),
    ].filter(({ name }) => !waived?.includes(name));
    const lines = (await readFile(path, "utf8")).split("\n");
    lines.forEach((line, index) => {
      if (/^\s*(?:\/\/|\*|\/\*)/.test(line)) return;
      for (const { name, regex } of rules) {
        for (const match of line.matchAll(regex)) {
          console.error(`${file}:${index + 1}: ${name}: ${match[0]}`);
          failures++;
        }
      }
    });
  }
}

if (failures) {
  console.error(`\n${failures} uses outside the tokens`);
  process.exit(1);
}
console.log("everything uses the tokens");

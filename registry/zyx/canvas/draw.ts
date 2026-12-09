// Diagram v1 in the browser: reads the spec inside the page, lays it out
// (layout.ts), draws it as SVG and adds pan and zoom. Built to
// https://ui.zyx.tw/canvas/v1.js; a page loads it with one script tag.

import {
  GROUP_PAD,
  ROW_SIZE,
  TITLE_SIZE,
  layout,
  readSpec,
  type Layout,
  type Tone,
} from "./layout";

const NS = "http://www.w3.org/2000/svg";
const INK = "#2a2623";
const PAPER = "#fdfcfa";
// Tones sort devices into kinds. The words on the card say the kind too, so
// the hue is never the only label.
const TONE: Record<Tone, { stroke: string; text: string; line: string }> = {
  ink: { stroke: INK, text: INK, line: INK },
  muted: { stroke: "#6f6a63", text: "#6f6a63", line: "#cfcac1" },
  blue: { stroke: "#2563eb", text: "#2563eb", line: "#2563eb" },
  amber: { stroke: "#b45309", text: "#b45309", line: "#b45309" },
};
const GROUP_LINE = {
  ink: "#cfcac1",
  muted: "#cfcac1",
  blue: "#a9c0f5",
  amber: "#e5c18a",
};
const DASH = "6 5";
const MIN_READABLE = 0.75;
const MARGIN = 24;
const TOP = 64;

type Attrs = Record<string, string | number>;
function el<K extends keyof SVGElementTagNameMap>(
  name: K,
  attrs: Attrs,
  parent: Element,
  text?: string
) {
  const node = document.createElementNS(NS, name);
  for (const key in attrs) node.setAttribute(key, String(attrs[key]));
  if (text !== undefined) node.textContent = text;
  parent.appendChild(node);
  return node;
}

function paint(world: SVGGElement, l: Layout) {
  for (const g of l.groups) {
    el(
      "rect",
      {
        x: g.x,
        y: g.y,
        width: g.w,
        height: g.h,
        rx: 16,
        fill: "none",
        stroke: GROUP_LINE[g.tone],
        "stroke-width": 2,
        "stroke-dasharray": "8 6",
      },
      world
    );
    el(
      "text",
      {
        x: g.x + 16,
        y: g.y + 28,
        "font-size": TITLE_SIZE,
        "font-weight": 500,
        fill: TONE[g.tone].text,
      },
      world,
      g.label
    );
  }
  const stroke = (color: string, dashed: boolean): Attrs => ({
    fill: "none",
    stroke: color,
    "stroke-width": 2,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    ...(dashed ? { "stroke-dasharray": DASH } : {}),
  });
  for (const b of l.buses)
    el(
      "path",
      {
        d: `M${b.x} ${b.y1}L${b.x} ${b.y2}`,
        ...stroke(TONE[b.tone].line, false),
      },
      world
    );
  for (const e of l.edges) {
    el(
      "path",
      {
        d: "M" + e.points.map((p) => p.join(" ")).join("L"),
        ...stroke(TONE[e.tone].line, e.dashed),
      },
      world
    );
    if (e.dot)
      el(
        "circle",
        { cx: e.dot[0], cy: e.dot[1], r: 5, fill: TONE[e.tone].line },
        world
      );
  }
  for (const n of l.nodes) {
    const tone = TONE[n.tone];
    const rows = n.rows ?? [];
    const left = n.x;
    const top = n.y - n.h / 2;
    el(
      "rect",
      {
        x: left,
        y: top,
        width: n.w,
        height: n.h,
        rx: 10,
        fill: PAPER,
        stroke: tone.stroke,
        "stroke-width": 2,
        ...(n.dashed ? { "stroke-dasharray": DASH } : {}),
      },
      world
    );
    el(
      "text",
      {
        x: left + 16,
        y: rows.length ? top + 24 : n.y + 5,
        "font-size": TITLE_SIZE,
        "font-weight": 500,
        fill: n.dashed ? TONE.muted.text : INK,
      },
      world,
      n.title
    );
    rows.forEach((row, k) =>
      el(
        "text",
        {
          x: left + 16,
          y: top + 45 + 20 * k,
          "font-size": ROW_SIZE,
          fill: n.dashed ? TONE.muted.text : tone.text,
        },
        world,
        row
      )
    );
  }
}

/**
 * `preview` draws the whole picture to fit its frame, with no Fit and 1:1
 * buttons and no room for the page corners: a diagram block on a page
 * canvas. `page` is the full-screen page.
 */
export function mount(
  spec: unknown,
  root: HTMLElement = document.body,
  view: "page" | "preview" = "page"
) {
  const top = view === "preview" ? MARGIN : TOP;
  const read = readSpec(spec);
  const l = read.spec ? layout(read.spec) : null;
  const errors = [...read.errors, ...(l?.errors ?? [])];

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = "https://ui.zyx.tw/fonts/maple-mono-nf-cn.css";
  document.head.appendChild(link);
  const style = document.createElement("style");
  style.textContent = `html,body{margin:0;height:100%;background:transparent;overflow:hidden;color:${INK};
font-family:"Maple Mono NF CN",ui-monospace,monospace;font-variant-ligatures:none}
#stage{position:fixed;inset:0;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}
#stage.drag{cursor:grabbing}svg{width:100%;height:100%;display:block}text{font-family:inherit}
#tools{position:fixed;right:12px;bottom:12px;display:flex;gap:16px;font-size:${TITLE_SIZE}px;line-height:26px}
#tools{background:rgba(253,252,250,.85);padding:0 8px}#tools button{all:unset;cursor:pointer;text-transform:uppercase;padding:7px 0}
#tools button:hover{text-decoration:underline;text-underline-offset:4px}
#err{position:fixed;left:12px;top:64px;right:12px;font-size:${ROW_SIZE}px;line-height:20px;color:#b91c1c;white-space:pre-wrap}`;
  document.head.appendChild(style);

  const stage = document.createElement("div");
  stage.id = "stage";
  const svg = document.createElementNS(NS, "svg");
  const world = document.createElementNS(NS, "g");
  svg.appendChild(world);
  stage.appendChild(svg);
  root.appendChild(stage);

  if (errors.length) {
    const box = document.createElement("div");
    box.id = "err";
    box.textContent = errors.join("\n");
    root.appendChild(box);
    console.error("diagram:", errors);
  }
  if (!l) return;

  paint(world, l);
  const box = {
    x: l.box.x - GROUP_PAD / 4,
    y: l.box.y,
    w: l.box.w + GROUP_PAD / 2,
    h: l.box.h,
  };

  const T = { x: 0, y: 0, k: 1 };
  const apply = () =>
    world.setAttribute("transform", `translate(${T.x} ${T.y}) scale(${T.k})`);
  // Fit the width, but never smaller than text a thumb can read: a phone
  // starts at the top left, and Fit shows the whole picture.
  const fit = () => {
    const W = innerWidth;
    const H = innerHeight;
    const k = Math.min(1, (W - 2 * MARGIN) / box.w, (H - top - MARGIN) / box.h);
    T.k = k;
    T.x = (W - box.w * k) / 2 - box.x * k;
    T.y = top - box.y * k;
    apply();
  };
  const home = () => {
    const W = innerWidth;
    const k = Math.min(1, Math.max(MIN_READABLE, (W - 2 * MARGIN) / box.w));
    T.k = k;
    // Wider than the screen: start on the first bus, the spine most
    // diagrams hang from, instead of the left edge.
    T.x =
      box.w * k <= W - 2 * MARGIN
        ? (W - box.w * k) / 2 - box.x * k
        : Math.min(
            MARGIN - box.x * k,
            W / 2 - (l.buses[0]?.x ?? box.x + box.w / 2) * k
          );
    T.y = top - box.y * k;
    apply();
  };
  const start = view === "preview" ? () => fit() : () => home();
  const actual = () => {
    T.k = 1;
    T.x = Math.max(MARGIN - box.x, (innerWidth - box.w) / 2 - box.x);
    T.y = top - box.y;
    apply();
  };
  const zoomAt = (cx: number, cy: number, f: number) => {
    const k = Math.max(0.1, Math.min(4, T.k * f));
    const r = k / T.k;
    T.x = cx - (cx - T.x) * r;
    T.y = cy - (cy - T.y) * r;
    T.k = k;
    apply();
  };

  const pts = new Map<number, [number, number]>();
  let last: [number, number] | null = null;
  let pinch = 0;
  stage.addEventListener("pointerdown", (e) => {
    stage.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    stage.classList.add("drag");
    last = [e.clientX, e.clientY];
  });
  stage.addEventListener("pointermove", (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()] as [[number, number], [number, number]];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / pinch);
      pinch = d;
    } else if (pts.size === 1 && last) {
      T.x += e.clientX - last[0];
      T.y += e.clientY - last[1];
      last = [e.clientX, e.clientY];
      apply();
    }
  });
  const up = (e: PointerEvent) => {
    pts.delete(e.pointerId);
    pinch = 0;
    last = pts.size ? [...pts.values()][0]! : null;
    if (!pts.size) stage.classList.remove("drag");
  };
  stage.addEventListener("pointerup", up);
  stage.addEventListener("pointercancel", up);
  stage.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      zoomAt(
        e.clientX,
        e.clientY,
        Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015))
      );
    },
    { passive: false }
  );
  stage.addEventListener("dblclick", start);
  addEventListener("resize", start);
  addEventListener("keydown", (e) => {
    const c: [number, number] = [innerWidth / 2, innerHeight / 2];
    if (e.key === "+" || e.key === "=") zoomAt(...c, 1.25);
    else if (e.key === "-") zoomAt(...c, 0.8);
    else if (e.key === "0") start();
    else return;
    e.preventDefault();
  });

  const tools = document.createElement("div");
  tools.id = "tools";
  for (const [label, run] of [
    ["Fit", fit],
    ["1:1", actual],
  ] as const) {
    const b = document.createElement("button");
    b.textContent = label;
    b.addEventListener("click", run);
    b.addEventListener("pointerdown", (e) => e.stopPropagation());
    tools.appendChild(b);
  }
  if (view === "page") root.appendChild(tools);

  // Draw once the font is in: the layout measures cells, not pixels, but
  // the first view should not jump when Maple Mono swaps in.
  start();
  (document.fonts?.ready ?? Promise.resolve()).then(start);
}

// A page that loads this script has its spec in <script type="application/json" id="diagram">.
function boot() {
  const tag = document.getElementById("diagram");
  if (!tag) return;
  let spec: unknown;
  try {
    spec = JSON.parse(tag.textContent ?? "");
  } catch (error) {
    spec = null;
    console.error("diagram: the spec is not JSON", error);
  }
  mount(
    spec,
    document.body,
    tag.dataset.view === "preview" ? "preview" : "page"
  );
}
if (typeof document !== "undefined") {
  if (document.readyState === "loading")
    addEventListener("DOMContentLoaded", boot);
  else boot();
}

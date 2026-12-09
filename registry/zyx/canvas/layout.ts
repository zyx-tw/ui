// Diagram v1: turns a diagram spec into geometry. No DOM, no dependencies:
// the same code lays out the page in the browser (draw.ts), the checker
// (check.ts) and the tests. Spec and rules: SPEC.md in this folder.

export type Tone = "ink" | "muted" | "blue" | "amber";
export const TONES: readonly Tone[] = ["ink", "muted", "blue", "amber"];

export type NodeSpec = {
  id: string;
  /** Column index, left to right. */
  col: number;
  /** The device's name, one line. */
  title: string;
  /** One `key: value` per line. */
  rows?: string[];
  tone?: Tone;
  /** A device that is not there yet, or a spare. */
  dashed?: boolean;
  /** The node spans this many columns and sits below everything in them. */
  span?: number;
};
export type BusSpec = {
  id: string;
  /** The column the line runs down. Nodes in this column are the heads. */
  col: number;
  tone?: Tone;
  /** A head node the line hangs from. */
  from?: string;
};
export type EdgeSpec = {
  from: string;
  to: string;
  tone?: Tone;
  dashed?: boolean;
};
export type GroupSpec = { label: string; tone?: Tone; nodes: string[] };
export type DiagramSpec = {
  v: 1;
  /** Pixels between two columns, edge to edge. */
  gap?: number;
  nodes: NodeSpec[];
  buses?: BusSpec[];
  edges?: EdgeSpec[];
  groups?: GroupSpec[];
};

export type Point = [number, number];
export type PlacedNode = NodeSpec & {
  tone: Tone;
  x: number;
  y: number;
  w: number;
  h: number;
};
export type PlacedEdge = {
  tone: Tone;
  dashed: boolean;
  points: Point[];
  /** Where an edge meets a bus: a dot is drawn there. */
  dot?: Point;
};
export type PlacedBus = {
  id: string;
  tone: Tone;
  x: number;
  y1: number;
  y2: number;
};
export type PlacedGroup = {
  label: string;
  tone: Tone;
  x: number;
  y: number;
  w: number;
  h: number;
};
export type Layout = {
  nodes: PlacedNode[];
  edges: PlacedEdge[];
  buses: PlacedBus[];
  groups: PlacedGroup[];
  /** Everything drawn fits in this box. */
  box: { x: number; y: number; w: number; h: number };
  errors: string[];
};

/** The type scale a diagram uses: title is body, rows are caption. */
export const TITLE_SIZE = 16;
export const ROW_SIZE = 14;
const ROW_STEP = 20;
const PAD_X = 16;
const BASE_H = 56;
const VGAP = 20;
const HEAD_GAP = 56;
const FOOT_GAP = 40;
export const GROUP_PAD = 20;
export const GROUP_TOP = 40;

/** Maple Mono: a Latin cell is 0.6 em, a Han character takes two. */
export function textWidth(text: string, size: number): number {
  let cells = 0;
  for (const ch of text) cells += /[ᄀ-鿿豈-﫿＀-￯]/.test(ch) ? 2 : 1;
  return cells * 0.6 * size;
}

function height(n: NodeSpec): number {
  return BASE_H + ROW_STEP * Math.max(0, (n.rows?.length ?? 0) - 1);
}
function width(n: NodeSpec): number {
  const rows = n.rows ?? [];
  const text = Math.max(
    textWidth(n.title, TITLE_SIZE),
    ...rows.map((r) => textWidth(r, ROW_SIZE))
  );
  return Math.ceil(text + 2 * PAD_X);
}

/**
 * Weighted isotonic regression: the values closest to `want` that keep
 * `want[i] + offset[i]` in order. Lays a column out so every node sits as
 * near its wanted center as the nodes above and below let it.
 */
function resolve(want: number[], weight: number[], need: number[]): number[] {
  // need[i]: the least distance from node i-1's center to node i's center.
  const pos: number[] = [];
  let sum = 0;
  for (let i = 0; i < want.length; i++) {
    sum += need[i] ?? 0;
    pos.push(sum);
  }
  const blocks: { w: number; m: number; n: number }[] = [];
  want.forEach((v, i) => {
    blocks.push({ w: weight[i]!, m: v - pos[i]!, n: 1 });
    while (blocks.length > 1) {
      const b = blocks[blocks.length - 1]!;
      const a = blocks[blocks.length - 2]!;
      if (a.m <= b.m) break;
      blocks.splice(-2, 2, {
        w: a.w + b.w,
        m: (a.w * a.m + b.w * b.m) / (a.w + b.w),
        n: a.n + b.n,
      });
    }
  });
  const out: number[] = [];
  for (const b of blocks) for (let k = 0; k < b.n; k++) out.push(b.m);
  return out.map((m, i) => m + pos[i]!);
}

export function layout(spec: DiagramSpec): Layout {
  const errors: string[] = [];
  const gap = spec.gap ?? 64;
  const byId = new Map<string, PlacedNode>();
  const busById = new Map<string, BusSpec>();
  const busCols = new Set<number>();

  for (const b of spec.buses ?? []) {
    if (busById.has(b.id)) errors.push(`duplicate id: ${b.id}`);
    busById.set(b.id, b);
    busCols.add(b.col);
  }
  for (const n of spec.nodes) {
    if (byId.has(n.id) || busById.has(n.id))
      errors.push(`duplicate id: ${n.id}`);
    if (!Number.isInteger(n.col) || n.col < 0)
      errors.push(`${n.id}: col must be a whole number from 0`);
    byId.set(n.id, {
      ...n,
      tone: n.tone ?? "ink",
      x: 0,
      y: 0,
      w: width(n),
      h: height(n),
    });
  }
  const nodes = [...byId.values()];
  const spans = nodes.filter((n) => (n.span ?? 1) > 1);
  const plain = nodes.filter((n) => (n.span ?? 1) <= 1);

  // Columns: left to right, a bus column has no width.
  const cols = [...new Set(nodes.map((n) => n.col).concat([...busCols]))].sort(
    (a, b) => a - b
  );
  const colW = new Map<number, number>();
  for (const c of cols)
    colW.set(
      c,
      busCols.has(c)
        ? 0
        : Math.max(0, ...plain.filter((n) => n.col === c).map((n) => n.w))
    );
  const colX = new Map<number, number>();
  let cursor = 0;
  for (const c of cols) {
    colX.set(c, cursor);
    cursor += colW.get(c)! + gap;
  }
  for (const n of plain) {
    const c = n.col;
    n.w = busCols.has(c) ? n.w : colW.get(c)!;
    n.x = busCols.has(c) ? colX.get(c)! - n.w / 2 : colX.get(c)!;
  }
  for (const n of spans) {
    const last =
      cols.filter((c) => c >= n.col && c < n.col + n.span!).at(-1) ?? n.col;
    if (!colX.has(n.col)) continue;
    n.x = colX.get(n.col)!;
    n.w = colX.get(last)! + colW.get(last)! - n.x;
  }

  // Rows. Heads (nodes in a bus column) stack at the top; every other
  // column starts below them, in the order the nodes are listed.
  const stack = (list: PlacedNode[], from: number) => {
    let y = from;
    for (const n of list) {
      n.y = y + n.h / 2;
      y += n.h + VGAP;
    }
    return y - VGAP;
  };
  let start = 0;
  for (const c of cols)
    if (busCols.has(c))
      start = Math.max(
        start,
        stack(
          plain.filter((n) => n.col === c),
          0
        )
      );
  const top = busCols.size ? start + HEAD_GAP : 0;
  const columns = cols
    .filter((c) => !busCols.has(c))
    .map((c) => plain.filter((n) => n.col === c));
  for (const list of columns) stack(list, top);

  // A node centers on the nodes it connects to in the columns to its right
  // (a switch on its carrels, a LAN on its router); a node with none stays
  // where the stack put it. Columns settle right to left.
  const edges = spec.edges ?? [];
  const right = (me: PlacedNode) => {
    const found: PlacedNode[] = [];
    for (const e of edges) {
      const other = e.from === me.id ? e.to : e.to === me.id ? e.from : null;
      const o = other ? byId.get(other) : undefined;
      if (o && (o.span ?? 1) <= 1 && !busCols.has(o.col) && o.col > me.col)
        found.push(o);
    }
    return found;
  };
  const settle = (list: PlacedNode[]) => {
    const near = list.map(right);
    const want = list.map((n, i) =>
      near[i]!.length
        ? near[i]!.reduce((s, o) => s + o.y, 0) / near[i]!.length
        : n.y
    );
    const weight = near.map((o) => (o.length ? 1 : 0.001));
    const need = list.map((n, i) =>
      i === 0 ? 0 : list[i - 1]!.h / 2 + VGAP + n.h / 2
    );
    resolve(want, weight, need).forEach((y, i) => (list[i]!.y = y));
  };
  for (const list of [...columns].reverse()) settle(list);
  // A tap on one side of a bus that lands on a tap on the other side reads
  // as one wire. Move it to the middle of the gap between the other taps,
  // when that is near and nothing is in the way.
  for (const b of spec.buses ?? []) {
    const taps = (e: EdgeSpec) =>
      e.from === b.id
        ? byId.get(e.to)
        : e.to === b.id
          ? byId.get(e.from)
          : undefined;
    const on = edges.map(taps).filter((n): n is PlacedNode => !!n);
    for (const n of on) {
      const against = on
        .filter((o) => o.col < b.col !== n.col < b.col)
        .map((o) => o.y)
        .sort((p, q) => p - q);
      if (!against.some((y) => Math.abs(y - n.y) < 28)) continue;
      const above = against.filter((y) => y < n.y).at(-1);
      const below = against.find((y) => y > n.y);
      const to =
        above !== undefined && below !== undefined ? (above + below) / 2 : n.y;
      if (Math.abs(to - n.y) > 40) continue;
      const mates = plain.filter((o) => o !== n && o.col === n.col);
      const clear = mates.every(
        (o) => Math.abs(o.y - to) >= (o.h + n.h) / 2 + VGAP || false
      );
      if (clear) n.y = to;
    }
  }
  // Keep everything below the heads.
  const lowest = Math.min(
    ...columns.flat().map((n) => n.y - n.h / 2),
    Infinity
  );
  if (Number.isFinite(lowest) && lowest < top)
    for (const n of columns.flat()) n.y += top - lowest;

  // Spanning nodes are the foot of the columns they cover.
  for (const n of spans) {
    const under = plain.filter(
      (p) => !busCols.has(p.col) && p.col >= n.col && p.col < n.col + n.span!
    );
    const bottom = Math.max(top, ...under.map((p) => p.y + p.h / 2));
    n.y = bottom + FOOT_GAP + n.h / 2;
  }

  // Edges.
  const placedEdges: PlacedEdge[] = [];
  const busEnds = new Map<string, number[]>();
  const busFrom = new Map<string, Point>();
  for (const b of spec.buses ?? []) {
    const head = b.from ? byId.get(b.from) : undefined;
    if (b.from && !head) errors.push(`bus ${b.id}: no node ${b.from}`);
    busEnds.set(b.id, []);
    if (head) busFrom.set(b.id, [colX.get(b.col)!, head.y + head.h / 2]);
  }
  for (const e of edges) {
    const a = byId.get(e.from);
    const b = byId.get(e.to);
    const busA = busById.get(e.from);
    const busB = busById.get(e.to);
    if ((!a && !busA) || (!b && !busB)) {
      errors.push(`edge ${e.from} to ${e.to}: unknown id`);
      continue;
    }
    const bus = busA ?? busB;
    if (bus) {
      const n = (busA ? b : a)!;
      if (!n) {
        errors.push(`edge ${e.from} to ${e.to}: both ends are buses`);
        continue;
      }
      const bx = colX.get(bus.col)!;
      const left = n.col < bus.col;
      if (n.col === bus.col) {
        errors.push(
          `edge ${e.from} to ${e.to}: a node in the bus column hangs from it with "from"`
        );
        continue;
      }
      const sx = left ? n.x + n.w : n.x;
      placedEdges.push({
        tone: e.tone ?? n.tone,
        dashed: e.dashed ?? !!n.dashed,
        points: [
          [sx, n.y],
          [bx, n.y],
        ],
        dot: [bx, n.y],
      });
      busEnds.get(bus.id)!.push(n.y);
      continue;
    }
    if (!a || !b) continue;
    if (a.col === b.col) {
      errors.push(
        `edge ${e.from} to ${e.to}: both nodes are in column ${a.col}`
      );
      continue;
    }
    const [l, r] = a.col < b.col ? [a, b] : [b, a];
    const sx = l.x + l.w;
    const ex = r.x;
    const bend = sx + gap / 2 > ex - 1 ? (sx + ex) / 2 : sx + gap / 2;
    placedEdges.push({
      tone: e.tone ?? b.tone,
      dashed: e.dashed ?? !!(a.dashed || b.dashed),
      points:
        Math.abs(l.y - r.y) < 0.5
          ? [
              [sx, l.y],
              [ex, r.y],
            ]
          : [
              [sx, l.y],
              [bend, l.y],
              [bend, r.y],
              [ex, r.y],
            ],
    });
  }
  const buses: PlacedBus[] = [];
  for (const b of spec.buses ?? []) {
    const ends = busEnds.get(b.id)!;
    const from = busFrom.get(b.id);
    const ys = [...ends, ...(from ? [from[1]] : [])];
    if (!ys.length) continue;
    buses.push({
      id: b.id,
      tone: b.tone ?? "ink",
      x: colX.get(b.col)!,
      y1: Math.min(...ys),
      y2: Math.max(...ys),
    });
  }

  // Groups: a frame around the nodes it names.
  const groups: PlacedGroup[] = [];
  for (const g of spec.groups ?? []) {
    const inside = g.nodes.map((id) => byId.get(id));
    if (inside.some((n) => !n)) {
      errors.push(`group ${g.label}: unknown node`);
      continue;
    }
    const list = inside as PlacedNode[];
    const x1 = Math.min(...list.map((n) => n.x)) - GROUP_PAD;
    const x2 = Math.max(...list.map((n) => n.x + n.w)) + GROUP_PAD;
    const y1 = Math.min(...list.map((n) => n.y - n.h / 2)) - GROUP_TOP;
    const y2 = Math.max(...list.map((n) => n.y + n.h / 2)) + GROUP_PAD;
    groups.push({
      label: g.label,
      tone: g.tone ?? "ink",
      x: x1,
      y: y1,
      w: x2 - x1,
      h: y2 - y1,
    });
  }

  // Cards must not touch.
  for (let i = 0; i < nodes.length; i++)
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i]!;
      const b = nodes[j]!;
      const apart =
        a.x + a.w <= b.x ||
        b.x + b.w <= a.x ||
        a.y + a.h / 2 <= b.y - b.h / 2 ||
        b.y + b.h / 2 <= a.y - a.h / 2;
      if (!apart) errors.push(`${a.id} and ${b.id} overlap`);
    }

  // The box everything fits in.
  const xs: number[] = [];
  const ys: number[] = [];
  for (const n of nodes)
    (xs.push(n.x, n.x + n.w), ys.push(n.y - n.h / 2, n.y + n.h / 2));
  for (const g of groups) (xs.push(g.x, g.x + g.w), ys.push(g.y, g.y + g.h));
  for (const b of buses) (ys.push(b.y1, b.y2), xs.push(b.x));
  const box = xs.length
    ? {
        x: Math.min(...xs),
        y: Math.min(...ys),
        w: Math.max(...xs) - Math.min(...xs),
        h: Math.max(...ys) - Math.min(...ys),
      }
    : { x: 0, y: 0, w: 0, h: 0 };
  return { nodes, edges: placedEdges, buses, groups, box, errors };
}

/** Reads a diagram spec from untrusted JSON; the reasons it is not one. */
export function readSpec(value: unknown): {
  spec?: DiagramSpec;
  errors: string[];
} {
  const errors: string[] = [];
  const v = value as Partial<DiagramSpec> | null;
  if (!v || typeof v !== "object")
    return { errors: ["the spec is not an object"] };
  if (v.v !== 1) errors.push("v must be 1");
  if (!Array.isArray(v.nodes) || !v.nodes.length)
    errors.push("nodes must be a list with 1 or more nodes");
  const tone = (t: unknown, where: string) => {
    if (t !== undefined && !TONES.includes(t as Tone))
      errors.push(`${where}: tone must be one of ${TONES.join(", ")}`);
  };
  for (const n of v.nodes ?? []) {
    if (
      !n ||
      typeof n.id !== "string" ||
      typeof n.title !== "string" ||
      typeof n.col !== "number"
    )
      errors.push("a node needs id, title and col");
    else {
      tone(n.tone, n.id);
      if (
        n.rows !== undefined &&
        (!Array.isArray(n.rows) || n.rows.some((r) => typeof r !== "string"))
      )
        errors.push(`${n.id}: rows must be a list of strings`);
      if (n.span !== undefined && !(Number.isInteger(n.span) && n.span >= 1))
        errors.push(`${n.id}: span must be a whole number from 1`);
    }
  }
  for (const e of v.edges ?? [])
    if (!e || typeof e.from !== "string" || typeof e.to !== "string")
      errors.push("an edge needs from and to");
    else tone(e.tone, `${e.from} to ${e.to}`);
  for (const b of v.buses ?? [])
    if (!b || typeof b.id !== "string" || typeof b.col !== "number")
      errors.push("a bus needs id and col");
  for (const g of v.groups ?? [])
    if (!g || typeof g.label !== "string" || !Array.isArray(g.nodes))
      errors.push("a group needs label and nodes");
  if (
    v.gap !== undefined &&
    !(typeof v.gap === "number" && v.gap >= 16 && v.gap <= 400)
  )
    errors.push("gap must be a number from 16 to 400");
  return errors.length ? { errors } : { spec: v as DiagramSpec, errors };
}

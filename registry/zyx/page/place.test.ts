import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, test } from "bun:test";
import Ajv2020 from "ajv/dist/2020";

import { parsePage } from "./parse";
import { blockTitle, place, target } from "../lib/page-place";

const dir = join(import.meta.dir, "examples");
const validate = new Ajv2020({ allErrors: true }).compile(
  JSON.parse(readFileSync(join(import.meta.dir, "schema.json"), "utf8"))
);
const read = (name: string) =>
  JSON.parse(readFileSync(join(dir, name), "utf8"));

describe("pages written as JSON", () => {
  const written = readdirSync(dir).filter(
    (f) =>
      f.endsWith(".json") &&
      !readdirSync(dir).includes(f.replace(/\.json$/, ".md"))
  );
  test("there is at least one", () =>
    expect(written.length).toBeGreaterThan(0));
  for (const name of written)
    test(`${name} fits the schema and places with no problems`, () => {
      const page = read(name);
      expect(validate(page), JSON.stringify(validate.errors)).toBe(true);
      expect(place(page).problems).toEqual([]);
    });
});

describe("place", () => {
  const placed = place(read("edges.json"));
  const col = (id: string) => placed.blocks.find((b) => b.id === id)!.col;

  test("columns follow the edges", () => {
    expect(col("goal")).toBe(0);
    expect(col("net")).toBe(1);
    expect(col("cost")).toBe(1);
    expect(col("demo")).toBe(2);
    expect(col("open")).toBe(2);
  });
  test("a written col wins, and a block without id is b<n>", () => {
    expect(col("b6")).toBe(3);
  });
  test("widths and heights", () => {
    const w = Object.fromEntries(placed.blocks.map((b) => [b.id, b.w]));
    // Only a written width or a type with no width of its own is fixed; the
    // rest fit their content between bounds.
    expect(w).toEqual({
      goal: undefined,
      net: 640,
      cost: undefined,
      demo: 800,
      open: undefined,
      b6: undefined,
    });
    const text = placed.blocks.find((b) => b.id === "goal")!;
    expect([text.min, text.max]).toEqual([320, 720]);
    expect(placed.blocks.find((b) => b.id === "demo")!.h).toBe(480);
  });
  test("the entry is the first block unless the page names one", () => {
    expect(placed.entry).toBe("goal");
    const page = read("edges.json");
    expect(place({ ...page, entry: "net" }).entry).toBe("net");
    const wrong = place({ ...page, entry: "nope" });
    expect(wrong.entry).toBe("goal");
    expect(wrong.problems).toEqual([
      'entry "nope" is not a block id on this page; the page opens on its first block.',
    ]);
  });
  test("a relation map: entry, topics, details", () => {
    const report = place(read("report.json"));
    expect(report.entry).toBe("summary");
    expect(Object.fromEntries(report.blocks.map((b) => [b.id, b.col]))).toEqual(
      { summary: 0, coverage: 1, cost: 1, desks: 2 }
    );
  });
  test("titles", () => {
    expect(placed.blocks.map((b) => b.title)).toEqual([
      "Goal",
      "Network",
      "Cost",
      "Live map",
      "Open the full map",
      "Notes",
    ]);
  });
  test("edge targets", () => {
    expect(placed.edges.map((e) => e.to)).toEqual([
      { kind: "block", id: "net" },
      { kind: "block", id: "cost" },
      { kind: "block", id: "demo" },
      { kind: "block", id: "open" },
      { kind: "page", page: "lab-net", block: "hex" },
      { kind: "path", path: "/tui-ideas.html" },
    ]);
  });
  test("an edge back up the list does not move a column", () => {
    const { blocks } = place({
      layout: "article",
      blocks: [
        { type: "text", id: "a", md: "" },
        { type: "text", id: "b", md: "" },
      ],
      edges: [
        { from: "a", to: "b" },
        { from: "b", to: "a" },
      ],
    });
    expect(blocks.map((b) => b.col)).toEqual([0, 1]);
  });
  test("problems name the fix, and bad edges are not drawn", () => {
    const { edges, problems } = place({
      layout: "article",
      blocks: [
        { type: "text", id: "a", md: "" },
        { type: "text", id: "a", md: "" },
      ],
      edges: [
        { from: "x", to: "a" },
        { from: "a", to: "nope" },
        { from: "a", to: "//evil.com" },
      ],
    });
    expect(edges).toEqual([]);
    expect(problems).toHaveLength(4);
    expect(problems[0]).toContain("is taken by block 1");
  });
  test("a compare page reads left to right: before, each option, after", () => {
    const { page } = parsePage(readFileSync(join(dir, "compare.md"), "utf8"));
    const placed = place(page).blocks;
    const options = placed.filter((b) => b.block.type === "option");
    const first = options[0]!.col;
    expect(options.map((b) => b.col)).toEqual(options.map((_, i) => first + i));
    const last = placed.indexOf(options.at(-1)!);
    for (const b of placed.slice(0, placed.indexOf(options[0]!)))
      expect(b.col).toBeLessThan(first);
    for (const b of placed.slice(last + 1))
      expect(b.col).toBeGreaterThan(options.at(-1)!.col);
  });
  test("an article without edges is one column", () => {
    const { page } = parsePage(readFileSync(join(dir, "article.md"), "utf8"));
    expect(new Set(place(page).blocks.map((b) => b.col))).toEqual(new Set([0]));
  });
});

describe("target", () => {
  test("reads the 4 kinds and refuses the rest", () => {
    expect(target("net")).toEqual({ kind: "block", id: "net" });
    expect(target("/a-1")).toEqual({
      kind: "page",
      page: "a-1",
      block: undefined,
    });
    expect(target("/vacuum/x.pdf")).toEqual({
      kind: "path",
      path: "/vacuum/x.pdf",
    });
    for (const bad of [
      "//evil.com",
      "https://x.com",
      "/a b",
      "/x.html#y",
      "NET",
    ])
      expect(target(bad)).toBeNull();
  });
  test("block titles fall back to what the block says", () => {
    expect(blockTitle({ type: "option", name: "AX3000" })).toBe("AX3000");
    expect(blockTitle({ type: "text", md: "plain" })).toBe("");
  });
});

describe("images width", () => {
  const images = (items: Record<string, unknown>[]) =>
    place({ blocks: [{ type: "images", items }] }).blocks[0].w;

  test("2 sharp captures fill 2 cells of 632", () => {
    expect(
      images([
        { src: "a.png", width: 2560, height: 1600 },
        { src: "b.png", width: 2560, height: 1600 },
      ])
    ).toBe(1320);
  });
  test("2 phone captures at 3x show at half their pixels", () => {
    expect(
      images([
        { src: "a.png", width: 1170, height: 2532 },
        { src: "b.png", width: 1170, height: 2532 },
      ])
    ).toBe(2 * 585 + 16 + 40);
  });
  test("an old 1x phone capture keeps its own size", () => {
    expect(images([{ src: "a.png", width: 390, height: 844 }])).toBe(430);
  });
  test("a picture of unknown size takes the most", () => {
    expect(images([{ src: "a.png" }])).toBe(1320);
  });
  test("a written w wins", () => {
    expect(
      place({ blocks: [{ type: "images", w: 640, items: [{ src: "a.png" }] }] })
        .blocks[0].w
    ).toBe(640);
  });
});

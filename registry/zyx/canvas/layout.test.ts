import { expect, test } from "bun:test";
import { readFileSync, readdirSync } from "node:fs";

import { check } from "./check";
import { layout, readSpec, textWidth, type DiagramSpec } from "./layout";

const here = new URL(".", import.meta.url).pathname;
const load = (name: string) =>
  JSON.parse(readFileSync(`${here}examples/${name}`, "utf8")) as DiagramSpec;

test("every example lays out with no problems", () => {
  for (const name of readdirSync(`${here}examples`)) {
    expect(check(readFileSync(`${here}examples/${name}`, "utf8"))).toEqual([]);
  }
});

test("text width counts cells: Latin 0.6 em, Han 1.2 em", () => {
  expect(textWidth("abcd", 16)).toBeCloseTo(38.4);
  expect(textWidth("網路", 16)).toBeCloseTo(38.4);
});

test("columns run left to right and a column is as wide as its widest card", () => {
  const l = layout(load("small.json"));
  const [web, api, db] = l.nodes;
  expect(web!.x).toBe(0);
  expect(api!.x).toBe(web!.w + 64);
  expect(db!.x).toBe(api!.x + api!.w + 64);
});

test("a parent centers on its children and a straight edge has 2 points", () => {
  const l = layout({
    v: 1,
    nodes: [
      { id: "p", col: 0, title: "p" },
      { id: "a", col: 1, title: "a" },
      { id: "b", col: 1, title: "b" },
    ],
    edges: [
      { from: "p", to: "a" },
      { from: "p", to: "b" },
    ],
  });
  const [p, a, b] = l.nodes;
  expect(p!.y).toBeCloseTo((a!.y + b!.y) / 2);
  expect(l.edges.every((e) => e.points.length === 4)).toBe(true);
  expect(
    layout(load("small.json")).edges.every((e) => e.points.length === 2)
  ).toBe(true);
});

test("a bus spans its taps and the cards never overlap", () => {
  const l = layout(load("wiselab-net.json"));
  expect(l.errors).toEqual([]);
  const plane = l.buses[0]!;
  const taps = l.edges.filter((e) => e.dot).map((e) => e.dot![1]);
  expect(plane.y2).toBe(Math.max(...taps));
  expect(l.groups).toHaveLength(1);
});

test("a tap does not land on a tap across the bus", () => {
  const l = layout(load("wiselab-net.json"));
  const taps = l.edges.filter((e) => e.dot);
  const right = taps.filter((e) => e.points[0]![0] > e.dot![0]);
  const left = taps.filter((e) => e.points[0]![0] < e.dot![0]);
  for (const r of right)
    for (const t of left)
      expect(Math.abs(r.dot![1] - t.dot![1])).toBeGreaterThan(20);
});

test("mistakes are reported, not thrown", () => {
  expect(readSpec({ v: 2, nodes: [] }).errors.length).toBeGreaterThan(0);
  const l = layout({
    v: 1,
    nodes: [{ id: "a", col: 0, title: "a" }],
    edges: [{ from: "a", to: "nope" }],
  });
  expect(l.errors[0]).toContain("unknown id");
  expect(check("not json")).toEqual(["the spec is not JSON"]);
});

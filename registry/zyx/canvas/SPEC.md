# Diagram v1

How to draw a network map or an architecture diagram on dev.zyx.tw. Use it every time a page is a picture of devices and their links, instead of writing SVG by hand.

A diagram is a `canvas` page (see the page format, `registry/zyx/page/SPEC.md`). Its HTML file holds the spec as data and loads one script. The script lays the spec out, draws it as SVG at 1:1 and adds pan and zoom. You write no coordinates.

## The page

`page.md`:

```md
---
v: 1
layout: canvas
title: WiseLab Network
src: wiselab-net.html
---
```

`wiselab-net.html`, stored with the page (`put`):

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>WiseLab Network</title>
  </head>
  <body>
    <script type="application/json" id="diagram">
      { "v": 1, "nodes": [ ... ] }
    </script>
    <script src="https://ui.zyx.tw/canvas/v1.js"></script>
  </body>
</html>
```

- The page title is in the corners already. The diagram does not repeat it.
- Write `<\/` for `</` inside the JSON, so a string cannot end the script tag.
- A diagram block on a page canvas loads the same runtime with `data-view="preview"` on the spec tag: the whole picture fits its frame, with no `FIT` and `1:1` buttons.
- `v1.js` is final in its version: a change that breaks a spec ships as `v2.js`.
- Check a spec before you put it: `bun registry/zyx/canvas/check.ts page.html` (the file may be the bare JSON). The page also prints the same problems on screen and in the console.
- Worked examples: `examples/wiselab-net.json` (a flat plane with 15 addresses, a router, 4 switches, 9 hosts) and `examples/small.json`.

## The spec

```json
{
  "v": 1,
  "gap": 64,
  "nodes": [{ "id": "hex", "col": 3, "title": "MikroTik router", "rows": ["wan: 140.118.123.226/24"], "tone": "blue" }],
  "buses": [{ "id": "plane", "col": 2, "from": "campus" }],
  "edges": [{ "from": "hex", "to": "plane", "tone": "amber" }],
  "groups": [{ "label": "Carrel  192.168.1.0/24", "tone": "amber", "nodes": ["hex", "sw1"] }]
}
```

| Part     | Fields                                                              | Draws                                                                  |
| -------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `nodes`  | `id`, `col`, `title`, `rows?`, `tone?`, `dashed?`, `span?`          | One card: the title, then one `key: value` per row                     |
| `buses`  | `id`, `col`, `tone?`, `from?`                                       | A vertical line that nodes tap into, with a dot at each tap            |
| `edges`  | `from`, `to`, `tone?`, `dashed?`                                    | A line between two nodes, or a node and a bus                          |
| `groups` | `label`, `nodes`, `tone?`                                           | A dashed frame around the nodes it lists                               |

- `tone` is `ink` (default), `muted`, `blue` or `amber`. It sorts devices into kinds. The card's words say the kind too, so the color is never the only label.
- `dashed` marks what is not there yet: a free address, a spare port, a private network behind a router.
- `gap` is the space between two columns, in px (default 64).

## Layout rules

You choose columns and order. The script does the rest.

1. **Columns**: `col` counts from 0, left to right. Every card in a column is as wide as the widest one.
2. **Order**: cards in a column run top to bottom in the order the `nodes` list gives them.
3. **Centering**: a card that links to cards in columns to its right sits at the middle of them. A switch sits at the middle of its hosts. A private LAN sits level with its router.
4. **Bus**: a bus has a column of its own and no width. The cards in that column (the heads) sit on top, and the line hangs from the one named in `from`. Cards on the left and on the right of the bus tap into it with `edges`.
5. **Elbow**: an edge between two columns bends in the middle of the gap, so edges from one card to many share one vertical line.
6. **Span**: a card with `span: n` covers `n` columns from its `col` and sits below everything in them. Use it for a note.
7. **Overlap**: the check fails when two cards touch. Move a card to another column or reorder the list.

## House rules

These come from Loki's corrections on the first network map. Each is a rule, not a taste.

1. **One node is one physical device**: a router, a switch, a host. A service or a site is not a node. A site is a `group`.
2. **Flat**: one plane in the middle, devices hang off it. No nesting beyond a group.
3. **The card carries the facts**: 1 title line, then `key: value` rows, 1 value per row. Two kinds of address go on two rows. Never join two values with `+`.
4. **The picture is the document**: write the setup on the picture, in a wide card at the foot. Do not split the answer into a picture and a text page. The picture alone must let another agent rebuild the setup.
5. **No extras**: no legend, no source line, no comment on a card, no title inside the picture.
6. **English only**, in the one face and in the three sizes the runtime sets (title 16 medium, rows 14). The background is the page's own.
7. **Plain names**: "Wi-Fi", not "back door Wi-Fi". Say `gateway`, not a nickname.

## On a phone

- The picture starts at 1:1 text, centered on the first bus (or the middle). The whole picture would make a 16px row 4px tall.
- Pinch to zoom, drag to pan, double tap for the start view. `FIT` at the bottom right shows everything, `1:1` the real size.
- The keys `+`, `-` and `0` zoom and reset.

## Where this lives

- `layout.ts`: spec to geometry. No DOM. The tests and `check.ts` use it too.
- `draw.ts`: the page side. `bun run canvas:build` writes `public/canvas/v1.js`, and `bun run build` runs it.
- `registry/zyx/canvas/layout.test.ts`: `bun run test:canvas`, part of CI.

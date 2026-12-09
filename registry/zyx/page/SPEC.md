# Page format v1

One format for what Kilo writes: a page on dev.zyx.tw and a rich reply in the Zyx chat. The web and the app each draw it with their own components.

- **Source**: Markdown with `kilo` blocks. This is what Kilo writes and what is stored.
- **Tree**: JSON. A converter turns the source into the tree; renderers draw only the tree.
- **Contract**: `schema.json` describes the tree. The files in `examples/` are the test fixtures for every converter and renderer: each `<name>.md` must convert to `<name>.json`.

## Source

A page is a Markdown file with a front matter block and a body.

````md
---
v: 1
layout: compare
title: Router comparison
---
The AX3000 is the better buy. The only difference is 6 GHz.

```kilo
{ "type": "option", "name": "AX3000", "summary": "Dual band, NT$2,490", "pick": true }
```
````

- The front matter is flat `key: value` lines. Values are strings, except `v`, which is an integer. A value may be wrapped in double quotes; nothing else is parsed (no lists, no nesting).
- A fence that opens with exactly ` ```kilo ` holds one JSON object with a string `type`: one block. It closes at the next ` ``` ` line, or at the end of the body.
- Everything between `kilo` fences is Markdown. Each run of it becomes one `text` block, without its leading and trailing blank lines. A run that is only blank lines is dropped.
- A `kilo` fence inside other fenced code (a Markdown example, say) is code, not a block.
- A chat reply is the same body without front matter. It has no layout and no title.

### Errors

A converter never fails on a body. Renderers draw whatever comes out.

- A `kilo` fence whose content is not a JSON object with a string `type` becomes a `text` block that shows the original as a code fence with the info string `json`.
- A missing or unknown `layout` becomes `article`. A missing `title` becomes the empty string.
- A front matter error is reported to the writer (the MCP `write` tool returns it); the page is still stored.

## Tree

```json
{
  "v": 1,
  "layout": "compare",
  "title": "Router comparison",
  "blocks": [{ "type": "text", "md": "The AX3000 is the better buy." }]
}
```

- `v`: the format version, `1`. A new block type or a new optional field does not change it. Changing what an existing field means does.
- A chat reply converts to `{ "v": 1, "blocks": [...] }`.
- A field not listed here is ignored.
- **Unknown blocks**: a renderer that meets a block type it does not know draws the block's JSON in a code box. It never drops it and never fails.

## Layouts

| Layout    | What it is                                                                 | Body                                    | Front matter |
| --------- | -------------------------------------------------------------------------- | --------------------------------------- | ------------ |
| `article` | A report, a plan, a note: blocks top to bottom                             | Any blocks                              |              |
| `compare` | 2 to 7 options side by side; on a phone, one per screen, swiped sideways   | Any blocks; consecutive `option` blocks form one row | |
| `table`   | One data table that fills the page, sortable by column                     | Text, then exactly 1 `table` block      |              |
| `deck`    | A slide.zyx.tw deck                                                        | Optional text shown under the deck      | `deck`: the deck's name on slide.zyx.tw |
| `canvas`  | Full-bleed interactive content or a large zoomable picture, inside the page frame (title and corners) | Empty | `src`: an HTML file stored with the page |
| `blank`   | Free HTML that is the whole page, with no frame                            | Empty                                   | `src`: an HTML file stored with the page |

- A network map or an architecture diagram is a `canvas` page with a spec and the shared runtime: see `registry/zyx/canvas/SPEC.md` (Diagram v1). Do not hand-write the SVG.
- The app draws `article`, `compare` and `table` natively. It opens `deck`, `canvas` and `blank` in a web view.
- `src` is a file name stored with the page (`[a-z0-9-]+\.html`). The web serves it from a sandboxed origin.
- A recommendation in `compare` is the `option` with `"pick": true`.

## Blocks

| Type      | Fields                                                                                                 | Draws                                       |
| --------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------- |
| `text`    | `md` (string, Markdown)                                                                                | Paragraphs, lists, headings, code, quotes   |
| `images`  | `items`: 1 to 4 of `{ src, alt?, caption? }`                                                           | A grid of pictures                          |
| `table`   | `columns` (strings), `rows` (arrays of string or number), `caption?`                                   | A table; numbers align right                |
| `card`    | `title`, `subtitle?`, `value?`, `image?`, `icon?`, `href?`                                             | One row: picture or icon, title and subtitle, value at the end |
| `stats`   | `items`: 1 to 8 of `{ label, value, icon?, level?, progress? }`                                        | Rows of label and value                     |
| `link`    | `url`, `title?`, `site?`                                                                               | A link preview                              |
| `sources` | `items`: 1 or more of `{ label, url? }`                                                                | Small source tags                           |
| `option`  | `name`, `image?`, `summary?`, `points?` (strings), `pick?` (boolean)                                   | One choice of a comparison                  |

- `value` and `table` cells are written as they should read (`"NT$2,490"`, `"24°"`). A number in a cell is a number: it sorts as one and aligns right.
- `level` is `low`, `mid` or `high` and colors only a dot or a bar with the data hues; the value is always written too.
- `progress` is a number from 0 to 1, drawn as a short bar.
- `href` and `url` are `https://` links.

### Pictures

- On a page, `src` and `image` are a file stored with the page (`[a-z0-9-]+\.(png|jpg|jpeg|webp|gif|svg)`) or an `https://dev.zyx.tw/` URL.
- In a chat reply, only `https://dev.zyx.tw/` URLs.
- A renderer draws any other value as its `alt` text, or nothing.
- An image in a `text` block's Markdown never loads. It is drawn as a link to its URL.

### Icons

`icon` is one of these names. Each renderer maps it to its own symbol set.

| Name      | SF Symbol                        | Lucide           |
| --------- | -------------------------------- | ---------------- |
| `sun`     | `sun.max`                        | `sun`            |
| `cloud`   | `cloud`                          | `cloud`          |
| `rain`    | `cloud.rain`                     | `cloud-rain`     |
| `wind`    | `wind`                           | `wind`           |
| `check`   | `checkmark`                      | `check`          |
| `cross`   | `xmark`                          | `x`              |
| `alert`   | `exclamationmark.triangle`       | `triangle-alert` |
| `clock`   | `clock`                          | `clock`          |
| `key`     | `key`                            | `key`            |
| `link`    | `link`                           | `link`           |
| `file`    | `doc`                            | `file`           |
| `cart`    | `cart`                           | `shopping-cart`  |
| `package` | `shippingbox`                    | `package`        |
| `chart`   | `chart.bar`                      | `chart-column`   |

An unknown icon name draws nothing.

## Pages on dev.zyx.tw

- A page's id is its path: `[a-z0-9-]+`, for example `router-compare-1207`.
- `/<id>` is the web page, `/<id>.json` the tree and `/<id>.md` the source.
- Files stored with a page live under `/<id>/`.

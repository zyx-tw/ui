# Page format v1

One format for what Kilo writes: a page on dev.zyx.tw and a rich reply in the Zyx chat. The web and the app each draw it with their own components.

- **Source**: Markdown with `kilo` blocks, or the tree itself as JSON. Kilo writes either; a page with edges is written as JSON.
- **Tree**: JSON. A converter turns Markdown into the tree; renderers draw only the tree.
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
- `edges` (optional): lines between blocks and to other pages. See [Canvas](#canvas).
- `draft` (optional): `true` keeps the page off the home map while it is being worked on. Its address works as usual.
- `entry` (optional): the id of the block a reader starts on. The first view opens on it: see [Reading](#reading). Without it, or when it names no block, the page opens on its first block. In Markdown it is the front matter key `entry`.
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

- Every page except `canvas` and `blank` is also drawn as a canvas: see [Canvas](#canvas). The layout only says where blocks go when none says its column.
- A network map or an architecture diagram is a `canvas` page with a spec and the shared runtime: see `registry/zyx/canvas/SPEC.md` (Diagram v1). Do not hand-write the SVG.
- The app draws `article`, `compare` and `table` natively. It opens `deck`, `canvas` and `blank` in a web view.
- `src` is a file name stored with the page (`[a-z0-9-]+\.html`). The web serves it from a sandboxed origin.
- A recommendation in `compare` is the `option` with `"pick": true`.

## Blocks

| Type      | Fields                                                                                                 | Draws                                       |
| --------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------- |
| `text`    | `md` (string, Markdown)                                                                                | Paragraphs, lists, headings, code, quotes, and inline bold, italic, code and links |
| `images`  | `items`: 1 to 4 of `{ src, alt?, caption?, width?, height? }`                                          | A grid of pictures, each whole              |
| `video`   | `src`, `poster?`, `alt?`, `caption?`, `width?`, `height?`, `duration?`                                 | One video, whole, played in place           |
| `table`   | `columns` (strings), `rows` (arrays of string or number), `caption?`                                   | A table; numbers align right                |
| `card`    | `title`, `subtitle?`, `value?`, `image?`, `icon?`, `href?`                                             | One row: picture or icon, title and subtitle, value at the end |
| `stats`   | `items`: 1 to 8 of `{ label, value, icon?, level?, progress? }`                                        | Rows of label and value                     |
| `link`    | `url`, `title?`, `site?`                                                                               | A link preview                              |
| `sources` | `items`: 1 or more of `{ label, url? }`                                                                | Small source tags                           |
| `option`  | `name`, `image?`, `summary?`, `points?` (strings), `pick?` (boolean)                                   | One choice of a comparison                  |
| `button`  | `label`, `href`                                                                                        | One button that opens `href`                |
| `frame`   | `src`, `embed?` (boolean)                                                                              | A web page inside the page; a link card when it cannot be embedded |
| `diagram` | `spec`: a Diagram v1 spec (`registry/zyx/canvas/SPEC.md`)                                              | A network map or an architecture diagram    |

Every block may also carry these fields. None of them changes what the block draws.

| Field   | Value                                     | Says                                                                                |
| ------- | ----------------------------------------- | ----------------------------------------------------------------------------------- |
| `id`    | `[a-z0-9-]{1,64}`, unique in the page     | Its name, for edges and links. A block without one is `b<n>`, `n` its place from 1 |
| `title` | string                                    | Its name in the list, on the canvas and at the top of its reading page             |
| `col`   | integer, 0 or more                        | Its column on the canvas                                                            |
| `w`     | integer, 240 to 1600, in px               | Its width on the canvas                                                             |
| `h`     | integer, 120 to 1200, in px               | Its height on the canvas: `frame` (500 unless set) and `diagram` only               |

- `value` and `table` cells are written as they should read (`"NT$2,490"`, `"24°"`). A number in a cell is a number: it sorts as one and aligns right.
- `level` is `low`, `mid` or `high` and colors only a dot or a bar with the data hues; the value is always written too.
- `progress` is a number from 0 to 1, drawn as a short bar.
- `href` and `url` are `https://` links. A `button`'s `href` may also be a path on dev.zyx.tw (`/lab-net`).
- A `frame`'s `src` is a file stored with the page (`[a-z0-9-]+\.html`), a path on dev.zyx.tw (`/tui-ideas.html`) or an `https://` URL. `embed: false` draws the link card at once; the dev.zyx.tw `write` tool sets it when the site refuses to be embedded.
- A `diagram`'s `spec` follows Diagram v1 and its house rules. It is drawn by the Diagram v1 runtime: whole on the canvas, with pan and zoom on its reading page.

### Pictures

- On a page, `src` and `image` are a file stored with the page (`[a-z0-9-]+\.(png|jpg|jpeg|webp|gif|svg)`) or an `https://dev.zyx.tw/` URL.
- In a chat reply, only `https://dev.zyx.tw/` URLs.
- A renderer draws any other value as its `alt` text, or nothing.
- An image in a `text` block's Markdown never loads. It is drawn as a link to its URL.

How a picture is sized:

1. **Whole, never cut**: the layout fixes a picture's width (the block's, or its cell's in a grid). Its height follows the picture's own proportion. No renderer crops a picture of an `images` block or an `option`.
2. **Grid**: 1 picture takes the whole width. 2 to 4 go 2 to a row, in equal columns. A row aligns at the top: each picture keeps its own height, and its caption sits right under it, on 1 line. The web puts 1 per row on a screen under 640 px wide.
3. **Sharp**: a picture of an `images` block shows no wider than half its pixels, so a 2x screen draws it sharp. A picture under 780 px wide (an old 1x capture) may show at up to its own width, at most 390 px.
4. **Height cap**: a picture taller than 3 times its width (a page-long capture) is scaled down until it is exactly 3 times its cell's width high, and starts at the left of its cell. Nothing fills the space beside it, and nothing is cut. A phone screenshot (about 1 to 2.2) is under the cap and takes the whole width. In the native apps, a picture in a scrolling view is also never taller than 70% of that view's height, so a portrait shows whole on one screen.
5. **Size known first**: `width` and `height` are the picture's size in pixels, upright (after its EXIF orientation). With them, a renderer reserves the right space before the picture loads, so the page never moves. dev.zyx.tw fills them in the page tree it serves, from the files stored with the page; a writer leaves them out.
6. **Size not known**: in a chat reply, or for a picture from a URL, a renderer reserves a 4:3 space, loads the picture, then sets its own proportion once. The page moves at most once per picture.
7. **Full screen**: in the native apps, a tap on a loaded picture of an `images` block or an `option` opens it alone, whole, on black. A tap, the close button or Escape closes it. On the web, a click on a picture of an `images` block on its reading page opens it alone: whole first (`FIT`), then at its own pixels (`1:1`), one image pixel to one screen pixel.
8. **Small pictures**: a `card`'s `image` is a square thumbnail. It fills the square and may be cut, since it is a mark, not content.

### Videos

- On a page, a `video`'s `src` is a file stored with the page (`[a-z0-9-]+\.(mp4|webm)`) or an `https://dev.zyx.tw/` URL. In a chat reply, only `https://dev.zyx.tw/` URLs. A renderer draws any other value as its `alt` text, or nothing.
- `poster` is a picture, under the rules of [Pictures](#pictures). Without one, a renderer shows the video's first frame.
- `width`, `height` and `duration` are the video's size in pixels, upright (after its rotation), and its length in seconds. dev.zyx.tw fills them in the page tree it serves from an MP4 stored with the page; a writer leaves them out.
- **Sized like a picture**: a video takes the block's whole width and its own proportion, never cut, under the height cap of [Pictures](#pictures) (3 widths, and 70% of the scrolling view in the native apps). On the web a video is also no taller than 70% of the window, so its controls stay on screen. A known size reserves the space; an unknown one holds 16:9 until the video's size is known, then settles once.
- **Plays in place**: the video plays inside the page, with the platform's controls. It never starts by itself; a tap or a click starts it, with its sound.
- **Save**: every renderer offers to save the file. The native apps save it to Photos on the iPhone (an MP4 only; Photos does not take WebM) and to Downloads on the Mac. The web shares the file where the browser can (on an iPhone, the share sheet offers Save Video), and otherwise opens it.
- dev.zyx.tw serves a video with `Content-Disposition: inline` and its file name, and answers byte ranges.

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

## Canvas

Every page is drawn on a canvas: blocks as boxes, edges as lines between them. On a phone the same blocks are a list first.

### Edges

```json
{
  "edges": [
    { "from": "goal", "to": "net", "label": "draws" },
    { "from": "net", "to": "/lab-net#hex", "dashed": true }
  ]
}
```

| Field    | Value                                     |
| -------- | ----------------------------------------- |
| `from`   | A block id on this page                   |
| `to`     | A target, below                           |
| `label`  | A few words on the line (optional)        |
| `dashed` | `true` for what is not there yet          |

`to` names one of 4 things:

1. A block on this page: `net`.
2. Another page: `/lab-net`.
3. A block on another page: `/lab-net#hex`.
4. Any other path on dev.zyx.tw, such as an old file: `/tui-ideas.html`.

A target on another page is drawn as a small page card at the end of the line; it opens that page. An edge whose `from` is not a block on the page is not drawn; the writer is told.

### Where blocks go

The writer does not give coordinates, as in Diagram v1.

1. **Columns**: `col` counts from 0, left to right. A block without `col` goes 1 column right of the furthest block before it in the list that has an edge to it, or to column 0.
2. **Compare pages**: on a `compare` page, a run of `option` blocks without `col` takes one column each, side by side.
3. **Order**: blocks in a column run top to bottom in list order.
4. **Width**: a block with `w` is that wide. `diagram` is 640 and `frame` 800. An `images` block is as wide as its pictures show sharp (Pictures 3), 2 to a row, at most 1320: 2 sharp desktop captures side by side are 632 px each. A picture of unknown size counts as the widest. Every other block is as wide as its content, within bounds: `text` 320 to 720, `table` 320 to 1600, `stats` 320 to 720, the others 240 to 560. A column is as wide as its widest block.
   - Prose (paragraphs, lists, quotes) stops at a readable measure of 42rem, about 40 CJK characters.
   - A table cell of 16 characters or fewer stays on one line. A longer cell wraps between 12rem and 24rem wide. A short label column never breaks a word or a CJK label into single characters.
   - A `stats` label and its value share a line when they fit; else the value goes under the label.
5. **Order to read**: the list order is the order on a phone and on the reading pages. Put blocks in the order a reader should meet them.
6. **Beside its source**: a block that an edge reaches from a column on its left starts no higher than that block, so a detail sits beside its topic.

### Reading

- A tap or a click on a block opens its reading page, `/<id>?b=<block>`: one narrow column, the block's title, the block, then the blocks its edges lead to and come from.
- Back returns to the canvas where it was.
- A `frame` or a `diagram` on the canvas is a preview: it takes no input until its reading page opens it.

### Gestures

| Where   | Pan                                  | Zoom                              | Reset                         |
| ------- | ------------------------------------ | --------------------------------- | ----------------------------- |
| Desktop | Two fingers on a trackpad, or drag   | Pinch, or Ctrl or Cmd with the wheel | `FIT` and `1:1`, keys `0`, `+`, `-` |
| Phone   | Drag                                 | Pinch                             | Double tap                    |

- Every screen starts on the entry block: its column centred across, at 1:1, or narrower when the column is wider than the screen (never below 0.75). When the entry block and the blocks under it in its column fit the screen, they are centred down; else the entry block starts with its top under the top corners. `1:1` returns there; `FIT` shows the whole page.
- The phone starts on the list, scrolled to the entry block; its canvas starts on the entry block.
- A map of pages (the dev.zyx.tw home) starts on `FIT`.

## Comparison pages

A page that puts pictures side by side to judge is read in a glance: the pictures carry it. It is a `compare` page, or any page with an `images` block of 2 or more that is not a report. A report takes one of the 2 shapes of [Writing a text-heavy page](#writing-a-text-heavy-page): one document (a `text` block with 2 or more headings) or a relation map (blocks joined by edges). Its pictures may sit side by side without the limits on words.

- **Large and sharp**: capture at 2x density, and only the part that changed, close up. A whole window made small shows nothing.
- **Few words**: 1 sentence with the conclusion, and 1 line under each picture. How a picture was taken (the browser, its version, the window size, the tool) goes in the issue, not on the page.
- **Only differences**: 2 pictures that look the same say nothing. Show the one, or capture where they differ.

dev.zyx.tw refuses a write (`write`, `edit`, or `put` of a picture the page shows) that breaks these, says why and stores nothing. An `edit` of an older page is refused only for what it adds or makes worse.

| Rule | Limit |
| --- | --- |
| A picture of an `images` block, on any page | At least 1200 px wide; 780 for a phone capture (taller than wide, or 1 to 3 times a 360 to 440 px screen) |
| Text outside titles and captions, on a comparison page | At most 40 words: a CJK character or a Latin word is 1; Markdown headings are titles |
| A caption, on a comparison page | At most 20 words: 1 line on a phone |
| 2 pictures of the same size on a page | Not the same: more than 1 pixel in 10,000 differs beyond compression noise, or the whole picture differs by a shade (a mean of 2.5 levels per channel), compared at most 1024 px wide |

Two things on a comparison page are warnings, not refusals: a picture in the proportion of a whole window (a desktop 16:10 to 16:9 at 1200 px or wider, or a phone screen), and words about how a picture was taken (a browser and its version, `viewport`, a window size).

## Writing a text-heavy page

A report, an analysis or a plan is read, not browsed. Give it one of these 2 shapes, and say where it starts.

1. **One document**: a single `text` block holds the whole page, with headings. Tables and pictures that belong in it follow it as their own blocks, in reading order, in the same column. The page opens on the document.
2. **A relation map**: an entry block (the conclusion, in a few lines) leads by edges to topic blocks, and each topic leads to its detail blocks. Set `entry` to the entry block. Columns follow the edges: entry, topics, details, left to right; a detail sits beside its topic.

- Do not stack 10 small blocks in one column: that is a document cut into pieces. Merge them into one `text` block, or connect them as a map.
- A block holds one thing: one topic, one table, one set of numbers. Its `title` names it.
- Put the entry block first in the list, so a phone reads it first.

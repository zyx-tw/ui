# Kit

The kit puts ui.zyx.tw's components and theme into a page written as one HTML file. Use it for an interactive page stored on dev.zyx.tw, a demo or a tool that has no build step.

It is built from this registry (`bun run kit:build`). The page therefore uses the same components, tokens and type as every zyx.tw app.

| File | What it gives |
| --- | --- |
| `https://ui.zyx.tw/kit/v1.css` | The theme, its fonts, the components' styles and the layout utilities a page writes |
| `https://ui.zyx.tw/kit/v1.js` | `window.Zyx`: React, `html` (JSX without a build), `mount`, `cn` and `ui` (the components) |

## Starter

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Router plan</title>
<link rel="stylesheet" href="https://ui.zyx.tw/kit/v1.css">
<script src="https://ui.zyx.tw/kit/v1.js"></script>
</head>
<body class="bg-background text-foreground font-sans text-body antialiased">
<script>
const { html, mount, useState, ui } = Zyx
const { Page, Select, SelectTrigger, SelectValue, SelectContent, SelectItem } = ui

function App() {
  const [kind, setKind] = useState("all")
  const items = [{ value: "all", label: "All" }, { value: "wifi", label: "Wi-Fi" }]
  return html`
    <${Page} title="Router plan">
      <${Select} value=${kind} onValueChange=${setKind} items=${items}>
        <${SelectTrigger} aria-label="Kind" className="w-48"><${SelectValue} /></${SelectTrigger}>
        <${SelectContent}>
          ${items.map((i) => html`<${SelectItem} key=${i.value} value=${i.value}>${i.label}</${SelectItem}>`)}
        </${SelectContent}>
      </${Select}>
    </${Page}>`
}

mount(html`<${App} />`)
</script>
</body>
</html>
```

## Rules

1. Load both files from ui.zyx.tw. Never copy the theme into the page. A product that must open without a network (a Home Screen app) ships a pinned copy of the two files and refreshes it from here; it still never edits them.
2. Pass `className`, not `class`, to a component.
3. Use the components for controls: `Select` for a filter with several values, `Button`, `Toggle`, `Tabs`, `Switch`.
4. Write layout with the utilities (`flex`, `grid`, `gap-4`, `text-caption`, `bg-muted`). Never write a color, a font size or a radius of your own.
5. `Page` draws the column and the title. dev.zyx.tw draws the corners over the page.
6. A data value that needs a color takes `data-low`, `data-mid` or `data-high`, and the value is also written.

`ui` holds Page, SectionTitle, Badge, the Banner parts, Bubble, the ChoiceCard parts, CodeInput, the Composer parts, Input, the Message parts, the Reaction parts, ReplyQuote, Button, ClaudeCode, CopyButton, EmptyState, ErrorState, Frame, Stat, StatList, StatusDot, the Select parts, Separator, Skeleton, Spinner, Switch, the Table parts, the Tabs parts, Toggle and the Tooltip parts. `version` is 1. A breaking change ships as v2 and leaves v1 where it is.

```
██╗   ██╗██╗   ███████╗██╗   ██╗██╗  ██╗████████╗██╗    ██╗
██║   ██║██║   ╚══███╔╝╚██╗ ██╔╝╚██╗██╔╝╚══██╔══╝██║    ██║
██║   ██║██║     ███╔╝  ╚████╔╝  ╚███╔╝    ██║   ██║ █╗ ██║
██║   ██║██║    ███╔╝    ╚██╔╝   ██╔██╗    ██║   ██║███╗██║
╚██████╔╝██║██╗███████╗   ██║   ██╔╝ ██╗██╗██║   ╚███╔███╔╝
 ╚═════╝ ╚═╝╚═╝╚══════╝   ╚═╝   ╚═╝  ╚═╝╚═╝╚═╝    ╚══╝╚══╝
```

# ui.zyx.tw

The zyx.tw design system: one base of grayscale tokens and lightweight components on Base UI, served as a shadcn registry.

Every component is our own rewrite that keeps only the variants the zyx.tw apps use and takes every value from the tokens: a terminal look in one monospace face, four type sizes, square corners, two motion durations. The rules behind it live in [`DESIGN.md`](DESIGN.md).

## Use it

Init a project from the base. It writes the tokens, adds the fonts and registers the `@zyx` registry:

```bash
bunx shadcn@latest init https://ui.zyx.tw/r/base.json
```

Then add components by name. Init installs a stock button; overwrite it with ours:

```bash
bunx shadcn@latest add @zyx/button -o
bunx shadcn@latest add @zyx/dialog @zyx/select
```

### SwiftUI

The same names on Apple platforms come from the Swift package `ZyxUI` at the root of this repo (sources in `swift/`). It holds the shared spaces, corners and glass styles (`Space`, `Corner`, `Control`, `glassCard()`) and draws the page format (`PageView`, `PageScreen`, `BlockView`). Add it with Swift Package Manager, pinned to a tag:

```swift
.package(url: "https://github.com/zyx-tw/ui.git", exact: "<tag>")
```

Each platform keeps its own look: ZyxUI follows the app's DESIGN.md (Liquid Glass, system text), the web follows this site's.

## For agents

Every page has a Markdown version, and the site describes itself to agents:

- [`/index.md`](https://ui.zyx.tw/index.md): the home page as Markdown, with every item, its description, its install command and its JSON
- [`/llms.txt`](https://ui.zyx.tw/llms.txt): when to use the registry and how, as an llmstxt.org index
- [`/agent-instructions.md`](https://ui.zyx.tw/agent-instructions.md): the call order and the rules an agent follows

All three are built from `registry.json` by route handlers under `app/`, so they list exactly what `/r/` serves. The home page links them with a `Link` header (set in `vercel.json`, since the site is a static export) and a `<link rel="alternate">`, and carries JSON-LD.

## Tech Stack

- **Framework**: Next.js 16 (App Router, static export)
- **Styling**: Tailwind CSS v4, tw-animate-css
- **Components**: our own, on Base UI
- **Registry**: shadcn CLI
- **Package Manager**: Bun

## Getting Started

```bash
bun install
bun dev
```

## Add a Component

The source lives in `registry/zyx/components/ui/`; 

1. Write `registry/zyx/components/ui/<name>.tsx` (siblings imported relatively)
2. Register it in `registry.json`
3. Add its demo to `components/showcase.tsx`
4. `bun run build` regenerates `public/r/<name>.json` and checks it builds
5. Merge to `main`: CI builds the container image and the host serves `main` within a minute

## License

[MIT](LICENSE.md): fork it, butcher it, the registry pattern is the gift.

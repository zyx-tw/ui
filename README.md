<div align="center">

<h1>ui</h1>

<p><strong>The zyx.tw design system: grayscale tokens and Base UI components, served as a shadcn registry.</strong></p>

[![CI](https://img.shields.io/github/actions/workflow/status/zyx-tw/ui/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/zyx-tw/ui/actions)
[![Live](https://img.shields.io/badge/live-ui.zyx.tw-000000?style=flat-square)](https://ui.zyx.tw)
[![License](https://img.shields.io/github/license/zyx-tw/ui?style=flat-square)](LICENSE.md)

**English** | [繁體中文](README.zh-TW.md) | [简体中文](README.zh-CN.md)

</div>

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

## Agent pages

Every page has a Markdown version, and the site describes itself to agents:

- [`/index.md`](https://ui.zyx.tw/index.md): the home page as Markdown, with every item, its description, its install command and its JSON
- [`/llms.txt`](https://ui.zyx.tw/llms.txt): when to use the registry and how, as an llmstxt.org index
- [`/agent-instructions.md`](https://ui.zyx.tw/agent-instructions.md): the call order and the rules an agent follows

All three are built from `registry.json` by route handlers under `app/`, so they list exactly what `/r/` serves. The home page links them with a `Link` header (set in `Caddyfile`, since the site is a static export) and a `<link rel="alternate">`, and carries JSON-LD.

## Add a component

The source lives in `registry/zyx/components/ui/`.

1. Write `registry/zyx/components/ui/<name>.tsx` (siblings imported relatively)
2. Register it in `registry.json`
3. Add its demo to `components/showcase.tsx`
4. `bun run build` regenerates `public/r/<name>.json` and checks it builds
5. Merge to `main`: CI builds the container image and the host serves `main` within a minute

## For AI agents

Facts for coding agents and LLM tools. The rules for changing the code are in [AGENTS.md](AGENTS.md), and the design rules are in [DESIGN.md](DESIGN.md).

- **Summary**: Next.js static site that serves the zyx.tw design system as a shadcn registry, plus the Swift package `ZyxUI` for Apple platforms.
- **Type**: web
- **Interfaces**: HTTP `https://ui.zyx.tw`, registry items at `/r/<name>.json`, agent pages `/index.md`, `/llms.txt` and `/agent-instructions.md`, Swift package `ZyxUI`
- **Install**: `bun install`
- **Run**: `bun dev`
- **Verify**: `bun run build` regenerates `public/r/` and fails when an item does not build
- **Config**: none
- **Secrets**: none
- **Limits**: one look, made for the zyx.tw apps: 1 monospace face, 4 type sizes, square corners.

## Development

```sh
git clone https://github.com/zyx-tw/ui && cd ui
bun install
bun run typecheck && bun run lint && bun run format:check && bun run test:page
```

CI runs the typecheck, lint, Prettier, the token rules, the tests and the build. A merge to main deploys the image once that passes. `swift test` and the iOS build run in their own workflow, only when `swift/`, `Package.swift` or the page fixtures change, so a queue on the Mac runner never holds back the website.

## License

[MIT](LICENSE.md)

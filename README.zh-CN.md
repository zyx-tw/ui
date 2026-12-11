<!-- 翻译自 README.md(2026-12-11 版)。只翻 "For AI agents" 以上的章节，英文版更新时一起改。 -->

<div align="center">

<h1>ui</h1>

<p><strong>zyx.tw 设计系统：灰阶 token 与 Base UI 组件，以 shadcn registry 提供。</strong></p>

[![CI](https://img.shields.io/github/actions/workflow/status/zyx-tw/ui/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/zyx-tw/ui/actions)
[![Live](https://img.shields.io/badge/live-ui.zyx.tw-000000?style=flat-square)](https://ui.zyx.tw)
[![License](https://img.shields.io/github/license/zyx-tw/ui?style=flat-square)](LICENSE.md)

[English](README.md) | [繁體中文](README.zh-TW.md) | **简体中文**

</div>

每个组件都是我们自己重写的，只留 zyx.tw 各 app 用到的变体，所有数值都取自 token：一种等宽字体的终端机风格、4 种字级、直角、2 种动画时长。背后的规则写在 [`DESIGN.md`](DESIGN.md)。

## 使用方式

从 base 初始化项目。它会写入 token、加入字体，并登记 `@zyx` registry：

```bash
bunx shadcn@latest init https://ui.zyx.tw/r/base.json
```

再依名称加入组件。init 会装一个预设的 button，用我们的覆盖它：

```bash
bunx shadcn@latest add @zyx/button -o
bunx shadcn@latest add @zyx/dialog @zyx/select
```

### SwiftUI

Apple 平台上的同名组件来自这个 repo 根目录的 Swift package `ZyxUI`(源代码在 `swift/`)。它包含共用的间距、圆角与玻璃样式(`Space`、`Corner`、`Control`、`glassCard()`)，并绘制页面格式(`PageView`、`PageScreen`、`BlockView`)。用 Swift Package Manager 加入，固定在某个 tag：

```swift
.package(url: "https://github.com/zyx-tw/ui.git", exact: "<tag>")
```

每个平台保有自己的外观：ZyxUI 跟着 app 的 DESIGN.md(Liquid Glass、系统字)，网页跟着这个站的。

## 给 agent 的页面

每个页面都有 Markdown 版，网站也会向 agent 介绍自己：

- [`/index.md`](https://ui.zyx.tw/index.md)：首页的 Markdown 版，列出每个项目、说明、安装指令与 JSON
- [`/llms.txt`](https://ui.zyx.tw/llms.txt)：什么时候、怎么用这个 registry，llmstxt.org 格式的索引
- [`/agent-instructions.md`](https://ui.zyx.tw/agent-instructions.md)：agent 要照的调用顺序与规则

这 3 个页面都由 `app/` 底下的 route handler 从 `registry.json` 产生，所以列出的正好是 `/r/` 提供的内容。首页用 `Link` header(设在 `Caddyfile`，因为网站是静态输出)与 `<link rel="alternate">` 连到它们，并带有 JSON-LD。

## 添加组件

源代码在 `registry/zyx/components/ui/`。

1. 写 `registry/zyx/components/ui/<name>.tsx`(同层组件用相对路径 import)
2. 在 `registry.json` 登记
3. 在 `components/showcase.tsx` 加上展示
4. `bun run build` 重新产生 `public/r/<name>.json`，并确认能建置
5. 合并到 `main`：CI 建好容器映像，主机在 1 分钟内提供 `main` 的版本

## 其他

给 AI agent 的结构化信息与开发说明在[英文版](README.md#for-ai-agents)。

## 授权

[MIT](LICENSE.md)

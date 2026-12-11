<!-- 翻譯自 README.md(2026-12-11 版)。只翻 "For AI agents" 以上的章節，英文版更新時一起改。 -->

<div align="center">

<h1>ui</h1>

<p><strong>zyx.tw 設計系統：灰階 token 與 Base UI 元件，以 shadcn registry 提供。</strong></p>

[![CI](https://img.shields.io/github/actions/workflow/status/zyx-tw/ui/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/zyx-tw/ui/actions)
[![Live](https://img.shields.io/badge/live-ui.zyx.tw-000000?style=flat-square)](https://ui.zyx.tw)
[![License](https://img.shields.io/github/license/zyx-tw/ui?style=flat-square)](LICENSE.md)

[English](README.md) | **繁體中文** | [简体中文](README.zh-CN.md)

</div>

每個元件都是我們自己重寫的，只留 zyx.tw 各 app 用到的變體，所有數值都取自 token：一種等寬字型的終端機風格、4 種字級、直角、2 種動畫時長。背後的規則寫在 [`DESIGN.md`](DESIGN.md)。

## 使用方式

從 base 初始化專案。它會寫入 token、加入字型，並登記 `@zyx` registry：

```bash
bunx shadcn@latest init https://ui.zyx.tw/r/base.json
```

再依名稱加入元件。init 會裝一個預設的 button，用我們的覆蓋它：

```bash
bunx shadcn@latest add @zyx/button -o
bunx shadcn@latest add @zyx/dialog @zyx/select
```

### SwiftUI

Apple 平台上的同名元件來自這個 repo 根目錄的 Swift package `ZyxUI`(原始碼在 `swift/`)。它包含共用的間距、圓角與玻璃樣式(`Space`、`Corner`、`Control`、`glassCard()`)，並繪製頁面格式(`PageView`、`PageScreen`、`BlockView`)。用 Swift Package Manager 加入，固定在某個 tag：

```swift
.package(url: "https://github.com/zyx-tw/ui.git", exact: "<tag>")
```

每個平台保有自己的外觀：ZyxUI 跟著 app 的 DESIGN.md(Liquid Glass、系統字)，網頁跟著這個站的。

## 給 agent 的頁面

每個頁面都有 Markdown 版，網站也會向 agent 介紹自己：

- [`/index.md`](https://ui.zyx.tw/index.md)：首頁的 Markdown 版，列出每個項目、說明、安裝指令與 JSON
- [`/llms.txt`](https://ui.zyx.tw/llms.txt)：什麼時候、怎麼用這個 registry，llmstxt.org 格式的索引
- [`/agent-instructions.md`](https://ui.zyx.tw/agent-instructions.md)：agent 要照的呼叫順序與規則

這 3 個頁面都由 `app/` 底下的 route handler 從 `registry.json` 產生，所以列出的正好是 `/r/` 提供的內容。首頁用 `Link` header(設在 `Caddyfile`，因為網站是靜態輸出)與 `<link rel="alternate">` 連到它們，並帶有 JSON-LD。

## 新增元件

原始碼在 `registry/zyx/components/ui/`。

1. 寫 `registry/zyx/components/ui/<name>.tsx`(同層元件用相對路徑 import)
2. 在 `registry.json` 登記
3. 在 `components/showcase.tsx` 加上展示
4. `bun run build` 重新產生 `public/r/<name>.json`，並確認能建置
5. 合併到 `main`：CI 建好容器映像，主機在 1 分鐘內提供 `main` 的版本

## 其他

給 AI agent 的結構化資訊與開發說明在[英文版](README.md#for-ai-agents)。

## 授權

[MIT](LICENSE.md)

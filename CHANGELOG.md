# Changelog

## [2.0.0](https://github.com/zyx-tw/ui/compare/v1.3.0...v2.0.0) (2026-12-22)


### ⚠ BREAKING CHANGES

* remove agent-session, replaced by claude-code ([#99](https://github.com/zyx-tw/ui/issues/99))

### Features

* **claude-code:** a dark terminal window skin ([#108](https://github.com/zyx-tw/ui/issues/108)) ([4f233fc](https://github.com/zyx-tw/ui/commit/4f233fcbe48763e722adf3aea6279c586ea78425))
* **claude-code:** a fixed-height window whose session scrolls ([#111](https://github.com/zyx-tw/ui/issues/111)) ([033ccf9](https://github.com/zyx-tw/ui/commit/033ccf96b27c786930e2f8cee4c3f7436d214503))
* **claude-code:** Claude Code session block ([#92](https://github.com/zyx-tw/ui/issues/92)) ([5de9ab3](https://github.com/zyx-tw/ui/commit/5de9ab32830e9885553ac09cd73b6fe89af09095))
* **corners:** frost the top band on a phone, as ui.winlab.tw does ([#122](https://github.com/zyx-tw/ui/issues/122)) ([5dd7395](https://github.com/zyx-tw/ui/commit/5dd7395004160ed5e45b971843b5cc5430c81dc2)), closes [#120](https://github.com/zyx-tw/ui/issues/120)
* **film-colors:** the star's six sets of light and its grain, for www.zyx.tw ([#125](https://github.com/zyx-tw/ui/issues/125)) ([2ff8e6f](https://github.com/zyx-tw/ui/commit/2ff8e6fe8acfb542e3b85922ab085548fa142283))
* **kit:** export ClaudeCode from v1.js ([#95](https://github.com/zyx-tw/ui/issues/95)) ([#96](https://github.com/zyx-tw/ui/issues/96)) ([463633e](https://github.com/zyx-tw/ui/commit/463633ebf9d5cfa4a51d2b2e70c251b81024487e))
* **kit:** export EmptyState from v1.js ([#85](https://github.com/zyx-tw/ui/issues/85)) ([27f35a4](https://github.com/zyx-tw/ui/commit/27f35a4d44a4f7ac4aa8047be76bf1abbf712fc6))
* **layout:** the zyx.tw frame standard: 20/32px gutter, uppercase tips, clear corners on wide screens ([#112](https://github.com/zyx-tw/ui/issues/112)) ([a388540](https://github.com/zyx-tw/ui/commit/a38854044268d536cb0df284d3b0b0c192b959c6)), closes [#109](https://github.com/zyx-tw/ui/issues/109)
* let copy-button, empty-state, error-state and confirm-dialog take their own text ([#83](https://github.com/zyx-tw/ui/issues/83)) ([158e50a](https://github.com/zyx-tw/ui/commit/158e50a40ed1aec4058c46476291b2222cf8bcdc))
* **screensaver:** in place mode, the element drifts and the corners fade ([#101](https://github.com/zyx-tw/ui/issues/101)) ([459228c](https://github.com/zyx-tw/ui/commit/459228c96960d1dad8a231809ff265f71a0a6e76))
* **sonner, screensaver:** corner notifications and an idle screensaver ([#100](https://github.com/zyx-tw/ui/issues/100)) ([bddd43a](https://github.com/zyx-tw/ui/commit/bddd43a940ccd982a5277e7332adb7ee4ba6121f))
* **window:** a small draggable window on a phone that minimizes into MENU ([#123](https://github.com/zyx-tw/ui/issues/123)) ([744cbf4](https://github.com/zyx-tw/ui/commit/744cbf422afb94be682b242b6bf69a8508bc5a21))
* **window:** an Aqua skin, a softer XP blue, PDFs fit the width, an XP drag trail ([#102](https://github.com/zyx-tw/ui/issues/102)) ([b609259](https://github.com/zyx-tw/ui/commit/b6092598f0afa6d32fb29221d084355409d20eab))
* **window:** an XP style skin ([#94](https://github.com/zyx-tw/ui/issues/94)) ([297da16](https://github.com/zyx-tw/ui/commit/297da16b0b52dcbf091f2945aa819698a50e45de)), closes [#93](https://github.com/zyx-tw/ui/issues/93)
* **window:** draggable floating window with a viewer registry ([#88](https://github.com/zyx-tw/ui/issues/88)) ([0750c26](https://github.com/zyx-tw/ui/commit/0750c26187475b60139958decdd28437867fce64))
* **window:** one link out at the right end of the title bar ([#105](https://github.com/zyx-tw/ui/issues/105)) ([8f6ad00](https://github.com/zyx-tw/ui/commit/8f6ad00070440b8a7b95826a74bd8e33c1a1f864)), closes [#93](https://github.com/zyx-tw/ui/issues/93)
* **window:** visible plain edge on dark pages, flush XP content, footer controls ([#98](https://github.com/zyx-tw/ui/issues/98)) ([6a7d8bf](https://github.com/zyx-tw/ui/commit/6a7d8bfe31147aa11bc3c15298b7f06116d7bd15)), closes [#93](https://github.com/zyx-tw/ui/issues/93)


### Bug fixes

* **claude-code:** draw the dot as text on iOS Safari ([#119](https://github.com/zyx-tw/ui/issues/119)) ([2d6f483](https://github.com/zyx-tw/ui/commit/2d6f483be29d4cfd0d9b737a553380b8e558ccc3))
* **composer:** one left and right line, and a 4px-inset media tile in the attachment chip ([#78](https://github.com/zyx-tw/ui/issues/78)) ([e55c8b5](https://github.com/zyx-tw/ui/commit/e55c8b5f248ce5f56c6b4df031c6547065db2914))
* **confirm-dialog:** wrap a long title anywhere ([#81](https://github.com/zyx-tw/ui/issues/81)) ([b0ae692](https://github.com/zyx-tw/ui/commit/b0ae692bd2d94e2f41d44992bcf2fc6fa48a6936))
* **corners:** fit the folded MENU panel with equal room on every side ([#121](https://github.com/zyx-tw/ui/issues/121)) ([65c2f81](https://github.com/zyx-tw/ui/commit/65c2f819d817b42c06372b621b58d5f51723f3b2))
* **deps:** upgrade next to 16.5.3 ([#86](https://github.com/zyx-tw/ui/issues/86)) ([38a3f9c](https://github.com/zyx-tw/ui/commit/38a3f9c98a4397f1486f2296dd7af75c6a257785))
* **layout:** theme-color is the page background ([#117](https://github.com/zyx-tw/ui/issues/117)) ([d476a93](https://github.com/zyx-tw/ui/commit/d476a93b1227bc7bae75c177e6586e79162b68b0))
* **page-canvas:** route a forward line that skips columns through gaps ([#116](https://github.com/zyx-tw/ui/issues/116)) ([8d6bee4](https://github.com/zyx-tw/ui/commit/8d6bee4aba37ae720639026c279c6c8ea3d76f8e)), closes [#115](https://github.com/zyx-tw/ui/issues/115)
* **page-canvas:** route lines back to a left column through gaps ([#114](https://github.com/zyx-tw/ui/issues/114)) ([e70e60b](https://github.com/zyx-tw/ui/commit/e70e60b4dfd81296b91c1d6b9bf19e3a7565e6b2))
* **window:** open beside the trigger at the content's ratio, sharp two-viewer demo ([#91](https://github.com/zyx-tw/ui/issues/91)) ([989196c](https://github.com/zyx-tw/ui/commit/989196ccac8bfff79913373097211fe973404453))


### Performance

* **window:** the XP drag trail keeps 60 fps with 200 copies ([#104](https://github.com/zyx-tw/ui/issues/104)) ([fdd920d](https://github.com/zyx-tw/ui/commit/fdd920dbd2436d08d1f7b524f35b1ca9aa9971b7)), closes [#93](https://github.com/zyx-tw/ui/issues/93)


### Chores

* remove agent-session, replaced by claude-code ([#99](https://github.com/zyx-tw/ui/issues/99)) ([79c6886](https://github.com/zyx-tw/ui/commit/79c6886fc84c17b53c7dbbed5e9234d55d2fb177)), closes [#97](https://github.com/zyx-tw/ui/issues/97)

## [1.3.0](https://github.com/zyx-tw/ui/compare/v1.2.0...v1.3.0) (2026-12-19)


### Features

* add context-menu ([#73](https://github.com/zyx-tw/ui/issues/73)) ([968d0f4](https://github.com/zyx-tw/ui/commit/968d0f41106ea18c833a5430bd4c5d5c3bb8cbc8))
* **page:** large sharp pictures, and the comparison page rules ([#67](https://github.com/zyx-tw/ui/issues/67)) ([7876dd3](https://github.com/zyx-tw/ui/commit/7876dd334a914760275bfb533b8667f5384d1890))
* **swift:** draw images pictures sharp, at most half their pixels ([#72](https://github.com/zyx-tw/ui/issues/72)) ([e773ec1](https://github.com/zyx-tw/ui/commit/e773ec11bc904d82d998960e94d8fb8391af42d1)), closes [#69](https://github.com/zyx-tw/ui/issues/69)

## [1.2.0](https://github.com/zyx-tw/ui/compare/v1.1.3...v1.2.0) (2026-12-19)


### Features

* add stat, status-dot, copy-button and the error-state block ([#68](https://github.com/zyx-tw/ui/issues/68)) ([d0d45d0](https://github.com/zyx-tw/ui/commit/d0d45d0cc915c5ef12141e7c8f83b111838e8f4e))
* **chat:** add composer, choice-card, code-input and banner ([#64](https://github.com/zyx-tw/ui/issues/64)) ([3ffe5a4](https://github.com/zyx-tw/ui/commit/3ffe5a4eced60fdee2885d6f85ed19e384b34348))
* **chat:** add reaction, reply-quote and the composer's tray and attach button ([#66](https://github.com/zyx-tw/ui/issues/66)) ([475360b](https://github.com/zyx-tw/ui/commit/475360b1bf975f5b893db20637c6bcd08bfca51c))
* **theme:** rounder corners: control 14px, inner 10px, and a 26px window radius ([#70](https://github.com/zyx-tw/ui/issues/70)) ([19eacfb](https://github.com/zyx-tw/ui/commit/19eacfb32e9204bc2eba946c0bb5b7f9316ed921))


### Bug fixes

* **corners:** fill Safari's bars behind the edge fade on iPhone ([#54](https://github.com/zyx-tw/ui/issues/54)) ([8d1d56e](https://github.com/zyx-tw/ui/commit/8d1d56e5c18e141a5f2426901a110af7f77372aa))
* **corners:** keep the top corners fixed over a solid band on pages that scroll ([#62](https://github.com/zyx-tw/ui/issues/62)) ([1ac0f4e](https://github.com/zyx-tw/ui/commit/1ac0f4ec93da603d0ee284969a01688135bf2b8c)), closes [#61](https://github.com/zyx-tw/ui/issues/61)
* **corners:** scroll the corners away instead of a fixed edge fade ([#57](https://github.com/zyx-tw/ui/issues/57)) ([f222120](https://github.com/zyx-tw/ui/commit/f222120b90acd2cbd674e0b524e3555f6010f12b))

## [1.1.3](https://github.com/zyx-tw/ui/compare/v1.1.2...v1.1.3) (2026-12-11)


### Bug fixes

* **page:** read share support without setting state in an effect ([#51](https://github.com/zyx-tw/ui/issues/51)) ([2297cc4](https://github.com/zyx-tw/ui/commit/2297cc46564640c8212f657426e9786e2a27ae9d)), closes [#46](https://github.com/zyx-tw/ui/issues/46)
* **page:** save videos without popups or error pages, and link untitled list videos ([#49](https://github.com/zyx-tw/ui/issues/49)) ([e4db150](https://github.com/zyx-tw/ui/commit/e4db150ebc6dda54361de9dcd0ec22288c339df6)), closes [#44](https://github.com/zyx-tw/ui/issues/44) [#45](https://github.com/zyx-tw/ui/issues/45) [#46](https://github.com/zyx-tw/ui/issues/46)

## [1.1.2](https://github.com/zyx-tw/ui/compare/v1.1.1...v1.1.2) (2026-12-11)


### Bug fixes

* **page:** a video keeps the page's margins on a phone ([#43](https://github.com/zyx-tw/ui/issues/43)) ([7fdf385](https://github.com/zyx-tw/ui/commit/7fdf3853d848c20c4ce7e1c4643916ac48474baa))
* **page:** a video on the web is no taller than 70% of the window, its caption as wide as it ([#41](https://github.com/zyx-tw/ui/issues/41)) ([6cf179b](https://github.com/zyx-tw/ui/commit/6cf179b0f647257c0aa8999a0ec36ae4a984c8e9))


### Performance

* **page-canvas:** pan and zoom restyle 2 elements, not every block ([#48](https://github.com/zyx-tw/ui/issues/48)) ([a237fd9](https://github.com/zyx-tw/ui/commit/a237fd97eacf15d1311eaa75cf4c41a915747278))

## [1.1.1](https://github.com/zyx-tw/ui/compare/v1.1.0...v1.1.1) (2026-12-10)


### Bug fixes

* **page:** a video's caption and save button sit under the video, as wide as it ([#39](https://github.com/zyx-tw/ui/issues/39)) ([6f7b6ad](https://github.com/zyx-tw/ui/commit/6f7b6ad1c59dc3806561837c0a0b538b6c93915b))

## [1.1.0](https://github.com/zyx-tw/ui/compare/v1.0.1...v1.1.0) (2026-12-10)


### Features

* **page:** video block, played in place, with a save action ([#37](https://github.com/zyx-tw/ui/issues/37)) ([b2cdb5e](https://github.com/zyx-tw/ui/commit/b2cdb5eda4d9e029d2547d2b4a57e0feeae9f9f9))

## [1.0.1](https://github.com/zyx-tw/ui/compare/v1.0.0...v1.0.1) (2026-12-10)


### Bug fixes

* **page:** pictures fit 70% of the screen, tap opens full screen ([#35](https://github.com/zyx-tw/ui/issues/35)) ([644db04](https://github.com/zyx-tw/ui/commit/644db047ac6dfe52aae4d056f2f7fe99a9de5ac0))

## [1.0.0](https://github.com/zyx-tw/ui/compare/v1.0.0...v1.0.0) (2026-12-10)


### ⚠ BREAKING CHANGES

* **ui:** all previous registry items except theme-toggle are gone. Consumers keep their copied files; new installs use `shadcn add <name>` for base components and this registry for theme / zyx components. packages/cli (zyxui) still targets the old item set and needs a follow-up (deprecate or re-point at the theme item).

### Features

* **3d:** 3D text from Google Fonts ([#42](https://github.com/zyx-tw/ui/issues/42)) ([dc36e10](https://github.com/zyx-tw/ui/commit/dc36e10c538df3bb3706f53dcc57f3ce376d5bbb))
* **3d:** add 3d.zyx.tw, an SVG-to-3D editor with a shared renderer ([#32](https://github.com/zyx-tw/ui/issues/32)) ([1d66dde](https://github.com/zyx-tw/ui/commit/1d66ddea93c310b28a2839e9d10fcfa9c6e598a9))
* **3d:** move the controls into a floating bar with popovers ([#37](https://github.com/zyx-tw/ui/issues/37)) ([f1dcd38](https://github.com/zyx-tw/ui/commit/f1dcd3867abb76a5d186120fe40cae93b294829a))
* **3d:** the home mark leans further and follows a phone's turns ([#66](https://github.com/zyx-tw/ui/issues/66)) ([309e1e5](https://github.com/zyx-tw/ui/commit/309e1e54248cd444ae2132cc012b1e46d9881ea1))
* a star map of notes, Info and Project pages, pixel pictures ([#176](https://github.com/zyx-tw/ui/issues/176)) ([5bea66d](https://github.com/zyx-tw/ui/commit/5bea66d17f5acb6952d5615f631255a3d06a222f))
* add apps/time, link, temp, md + Projects section ([f467894](https://github.com/zyx-tw/ui/commit/f467894b9e9f35e569e701fa6eeb092ac2966267))
* adopt [@zyx1121](https://github.com/zyx1121) registry as www's design system ([#2](https://github.com/zyx-tw/ui/issues/2)) ([5518155](https://github.com/zyx-tw/ui/commit/55181552780e91ac4717cf941d4040737015859b))
* **agent-session:** a coding agent's session that keeps going ([#19](https://github.com/zyx-tw/ui/issues/19)) ([13573fd](https://github.com/zyx-tw/ui/commit/13573fd44bc164b2e284914f75fb175596ee3552))
* **base:** max-w-measure caps running text at 36 CJK characters ([#29](https://github.com/zyx-tw/ui/issues/29)) ([7b3c4d9](https://github.com/zyx-tw/ui/commit/7b3c4d97a204f9c99d986916c1e0248efd2dcd59))
* **canvas:** Diagram v1, a spec and a runtime for network maps and architecture diagrams ([#20](https://github.com/zyx-tw/ui/issues/20)) ([71c1df0](https://github.com/zyx-tw/ui/commit/71c1df0c0a1863d2a99e0a8deb1e7e32550b17a5))
* **cli:** add zyxui, the registry's own CLI ([#20](https://github.com/zyx-tw/ui/issues/20)) ([24da236](https://github.com/zyx-tw/ui/commit/24da2364959241d9070ec4c7a15fa716d4890f22))
* **corners:** fold the nav behind MENU on a phone ([#9](https://github.com/zyx-tw/ui/issues/9)) ([b366be4](https://github.com/zyx-tw/ui/commit/b366be4303a7fd277fa5b06b0db11108d8c919e4))
* default owned sites to Traditional Chinese with shared language selection ([#89](https://github.com/zyx-tw/ui/issues/89)) ([89b4677](https://github.com/zyx-tw/ui/commit/89b4677ea106cf86ee82e55512ec3b1854aa4f8d))
* initial commit ([ed3dbeb](https://github.com/zyx-tw/ui/commit/ed3dbebece3881706deb3cf8fa8bd2f077c24e73))
* **kit:** position, inset and z-index utilities for a page's own HTML ([#25](https://github.com/zyx-tw/ui/issues/25)) ([740b53b](https://github.com/zyx-tw/ui/commit/740b53b478375a6a28a18fc1257e2aa3e05b0ad8))
* **kit:** ui.zyx.tw components and theme for a one-file HTML page ([#22](https://github.com/zyx-tw/ui/issues/22)) ([6d292e9](https://github.com/zyx-tw/ui/commit/6d292e9114a254a0d0a118f3e4407c224ce785ef))
* **map:** kind, depth and typed links for every note ([#186](https://github.com/zyx-tw/ui/issues/186)) ([0ec8f6a](https://github.com/zyx-tw/ui/commit/0ec8f6aaeebcbfba33bd923482d008bc0823da32))
* **map:** notes only, one idea per note ([#177](https://github.com/zyx-tw/ui/issues/177)) ([bed8f0d](https://github.com/zyx-tw/ui/commit/bed8f0d24e0cb984758ab6c465fe761870addc28))
* **map:** rewrite the notes, merge 4, split 4, and a calmer reading page ([#187](https://github.com/zyx-tw/ui/issues/187)) ([6dc6d34](https://github.com/zyx-tw/ui/commit/6dc6d347c41ceef3e9cc05fd8c75799fcb8a0413))
* merge ui.zyx.tw and 1909.zyx.tw into the turborepo ([#4](https://github.com/zyx-tw/ui/issues/4)) ([975b586](https://github.com/zyx-tw/ui/commit/975b58632288a7874768ec71306527161a2502cf))
* **observability:** wire apps to Sensorium via shared @workspace/otel package ([#11](https://github.com/zyx-tw/ui/issues/11)) ([1b4ad88](https://github.com/zyx-tw/ui/commit/1b4ad88e41ad69976692210e5a36951dba027dbe))
* **og:** every app shares one black-bg / white-zyx-shape OG image ([d2ec6fd](https://github.com/zyx-tw/ui/commit/d2ec6fd51339e45dc06a0eaf53bb880e6b31ac28))
* one icon for every zyx.tw app ([#242](https://github.com/zyx-tw/ui/issues/242)) ([531d92a](https://github.com/zyx-tw/ui/commit/531d92a52f4c16a81c00c1fca174c1b769741812))
* one Privacy and one Terms for every zyx.tw site ([#57](https://github.com/zyx-tw/ui/issues/57)) ([0be48fd](https://github.com/zyx-tw/ui/commit/0be48fddfaed037d766b4c99c696d8da523a6756))
* **page:** blocks fit their content, pages open on their entry block ([#28](https://github.com/zyx-tw/ui/issues/28)) ([807833f](https://github.com/zyx-tw/ui/commit/807833ffb30c3b05a652e39e2836664bf84d7cf8))
* **page:** every page is a canvas: edges, block names, button, frame and diagram blocks ([#21](https://github.com/zyx-tw/ui/issues/21)) ([1803f51](https://github.com/zyx-tw/ui/commit/1803f51bdf2e15abcbec95db390fab73f4c431ba))
* **page:** page format v1 spec, schema, converter and fixtures ([#14](https://github.com/zyx-tw/ui/issues/14)) ([55d9bb6](https://github.com/zyx-tw/ui/commit/55d9bb60117b13d6fa6e34ae96c2243568ddeac0))
* **page:** page-blocks, the web renderer for page trees ([#15](https://github.com/zyx-tw/ui/issues/15)) ([2b9bb36](https://github.com/zyx-tw/ui/commit/2b9bb36a4e0828c05f0092c24f59a4e21f3f67b9))
* **plump:** name the 3D editor and frost its toolbar ([#73](https://github.com/zyx-tw/ui/issues/73)) ([180dd79](https://github.com/zyx-tw/ui/commit/180dd79fa53c865aded23ce2f05d742cb2f4718e))
* **project:** keep the window in the middle while the list scrolls ([#197](https://github.com/zyx-tw/ui/issues/197)) ([2c72246](https://github.com/zyx-tw/ui/commit/2c72246d6d6ac1252a0b655a4d7791e705300695))
* **project:** pick the project by scrolling it to a fixed pointer ([#198](https://github.com/zyx-tw/ui/issues/198)) ([385f15e](https://github.com/zyx-tw/ui/commit/385f15e3850edda68aa91fb3c3cdbd21cec6ceac))
* redesign as one-screen-per-section flow with live status ([a78cdf3](https://github.com/zyx-tw/ui/commit/a78cdf3d941797804cc99332c4daa5c18014efe9))
* rhythm spacing, softer motion and effects ([#6](https://github.com/zyx-tw/ui/issues/6)) ([79ae628](https://github.com/zyx-tw/ui/commit/79ae62869ebe1ac92b0e2d99b1e6f69cb64881e6))
* run every zyx.tw app as a container on spawner ([#142](https://github.com/zyx-tw/ui/issues/142)) ([282986b](https://github.com/zyx-tw/ui/commit/282986bc7b9daf9362f4bb3cd7de715808ef1de3))
* **seo:** descriptive titles, crawlable headings, and a private 1909 ([#60](https://github.com/zyx-tw/ui/issues/60)) ([d288d1e](https://github.com/zyx-tw/ui/commit/d288d1e6b2531b1a71116c2ff7f59127f168e0c6))
* sign-in-button for zyx, Apple and Google ([#12](https://github.com/zyx-tw/ui/issues/12)) ([059ba71](https://github.com/zyx-tw/ui/commit/059ba71655941be620e90ef55d80c7da2379a095))
* soft white tokens, rounded controls and windows ([#4](https://github.com/zyx-tw/ui/issues/4)) ([7b18517](https://github.com/zyx-tw/ui/commit/7b185175ee6e198f9b2680f04bf2a4ea6aafc46e))
* **things:** auth-aware writes — login, new-block dialog, drag/drop/paste ([390f396](https://github.com/zyx-tw/ui/commit/390f39611cb4d3bdb54336987748dbb2e8332335))
* turborepo refactor with design system, mono UI, and four-corner shell ([01a68d9](https://github.com/zyx-tw/ui/commit/01a68d9e349e3835d1489a79dce57eabef2391b3))
* **ui:** add POC components, response rendering and shared surface styling ([#68](https://github.com/zyx-tw/ui/issues/68)) ([37628d7](https://github.com/zyx-tw/ui/commit/37628d7d65515e73f32390651f1d0be02bf98400))
* **ui:** adopt stock radius, Inter with Noto Sans JP and TC, dark default ([#41](https://github.com/zyx-tw/ui/issues/41)) ([d2f9471](https://github.com/zyx-tw/ui/commit/d2f9471ffb426d94971a68c04048ccbf5d32bc4f))
* **ui:** agent kit, the server half of agent web apps, as registry items ([#112](https://github.com/zyx-tw/ui/issues/112)) ([5270a7d](https://github.com/zyx-tw/ui/commit/5270a7df042b226035cfa32d8ad9d70495243441))
* **ui:** ascii and glyph-chart join the registry, with data hues ([#233](https://github.com/zyx-tw/ui/issues/233)) ([e7ce758](https://github.com/zyx-tw/ui/commit/e7ce758123021d624d5fab4a02ceaf09a977bb20))
* **ui:** breadcrumb, copy on click, registry facts, groups from categories ([#222](https://github.com/zyx-tw/ui/issues/222)) ([44d40e1](https://github.com/zyx-tw/ui/commit/44d40e11a70384e0fd99003726cfe142309b4d7d))
* **ui:** confirm-dialog, empty-state and status-page blocks ([#110](https://github.com/zyx-tw/ui/issues/110)) ([8543e50](https://github.com/zyx-tw/ui/commit/8543e50875645215af5ed3f0faa5b65bb3b2c17a))
* **ui:** corner tips on every zyx.tw site ([#59](https://github.com/zyx-tw/ui/issues/59)) ([db8ae24](https://github.com/zyx-tw/ui/commit/db8ae24e83edc202a14fd9b14782d8145399f60a))
* **ui:** corners and page motion without Next.js ([#216](https://github.com/zyx-tw/ui/issues/216)) ([ef53274](https://github.com/zyx-tw/ui/commit/ef532745ea142d92b786dcd329962aa219d172e5))
* **ui:** draw windows and fields with glyph frames ([#145](https://github.com/zyx-tw/ui/issues/145)) ([8910ccb](https://github.com/zyx-tw/ui/commit/8910ccbc9e6b9fe9019b21a1bde1dbb86fdb7fa9))
* **ui:** frosted, transparent overlays behind dialogs, alert dialogs, sheets and drawers ([#63](https://github.com/zyx-tw/ui/issues/63)) ([eaaa6ae](https://github.com/zyx-tw/ui/commit/eaaa6ae309849adbfa10e09891ef2cc48a7cb61e))
* **ui:** make the task starter a Next.js project ([#219](https://github.com/zyx-tw/ui/issues/219)) ([eafe721](https://github.com/zyx-tw/ui/commit/eafe72149f50de2aaad004e706543351d844d829))
* **ui:** make the terminal look the design system of every app ([#140](https://github.com/zyx-tw/ui/issues/140)) ([a597012](https://github.com/zyx-tw/ui/commit/a5970127697ca4d2e9365cf1332266b162279e60))
* **ui:** Maple Mono NF CN replaces Sarasa Mono TC as the one face ([#173](https://github.com/zyx-tw/ui/issues/173)) ([272afb4](https://github.com/zyx-tw/ui/commit/272afb4110fc801d657fb6dc5a11789bea99689f))
* **ui:** motion that never makes you wait ([#212](https://github.com/zyx-tw/ui/issues/212)) ([304a623](https://github.com/zyx-tw/ui/commit/304a6237df406ec08750ea08f12ed55463daf89f))
* **ui:** one four-corner frame for every zyx.tw app ([#48](https://github.com/zyx-tw/ui/issues/48)) ([e078e49](https://github.com/zyx-tw/ui/commit/e078e49baded31d05444f08bfb2b450d6efa64ca))
* **ui:** one page per component ([#108](https://github.com/zyx-tw/ui/issues/108)) ([ac2006d](https://github.com/zyx-tw/ui/commit/ac2006d82a5facb89b40b27b9f1973c5e44c3c48))
* **ui:** overlay token for floating surfaces ([#122](https://github.com/zyx-tw/ui/issues/122)) ([fc52bed](https://github.com/zyx-tw/ui/commit/fc52bed9946200299aec45d69c13b0407ee08b72))
* **ui:** pixel loaders: Spinner, Progress and a pixel Skeleton ([#213](https://github.com/zyx-tw/ui/issues/213)) ([d433bbe](https://github.com/zyx-tw/ui/commit/d433bbeae16cc44543056c3bfc608c247d3c1ef6))
* **ui:** publish the corners as @zyx1121/corners ([#109](https://github.com/zyx-tw/ui/issues/109)) ([61fa245](https://github.com/zyx-tw/ui/commit/61fa245b94d3b249234110694f3ab549060e7ef5))
* **ui:** rebuild ui.zyx.tw on stock shadcn/ui ([#22](https://github.com/zyx-tw/ui/issues/22)) ([10b8c27](https://github.com/zyx-tw/ui/commit/10b8c275230b5c9be232501c7a24dacb236fc7f2))
* **ui:** registry batch 1 — toaster, switch, select, skeleton, theme-toggle ([#17](https://github.com/zyx-tw/ui/issues/17)) ([88d68d4](https://github.com/zyx-tw/ui/commit/88d68d423cd076af5c44dbba2860ac4109fea5b7))
* **ui:** registry batch 2 — sheet, popover, tabs, kbd, stack ([#18](https://github.com/zyx-tw/ui/issues/18)) ([7bfeec1](https://github.com/zyx-tw/ui/commit/7bfeec124ebd639a2ecb595420d7d8189fd6f1d2))
* **ui:** switch base components from radix to base-nova ([#24](https://github.com/zyx-tw/ui/issues/24)) ([54d5d91](https://github.com/zyx-tw/ui/commit/54d5d91a29bbb429fe141573a43ad1beb82f39e7))
* **ui:** symmetric motion, a combobox menu that never squeezes, chart legend ([#111](https://github.com/zyx-tw/ui/issues/111)) ([fd4cc7a](https://github.com/zyx-tw/ui/commit/fd4cc7a3265fe2b543653954cc8a358016fa4a21))
* **ui:** tabs invert the active tab, no box around the list ([#153](https://github.com/zyx-tw/ui/issues/153)) ([d813992](https://github.com/zyx-tw/ui/commit/d813992fa25ca1edad9abec09478f053cda4b300))
* **ui:** tabs one line of text tall ([#175](https://github.com/zyx-tw/ui/issues/175)) ([d5727a9](https://github.com/zyx-tw/ui/commit/d5727a9051f9074bab20902a81096d6a86aeefac))
* **ui:** task starter and a layout item for projects outside this repo ([#217](https://github.com/zyx-tw/ui/issues/217)) ([e997651](https://github.com/zyx-tw/ui/commit/e997651a6da86e535165be93fcc3c5b69052c781))
* **ui:** the article figures join the registry ([#231](https://github.com/zyx-tw/ui/issues/231)) ([0a9ec3e](https://github.com/zyx-tw/ui/commit/0a9ec3e543ae3686738dad8bdd2888093fc1a848))
* **ui:** the full Chinese of Maple Mono NF CN for projects outside this repo ([#174](https://github.com/zyx-tw/ui/issues/174)) ([6d9c1ae](https://github.com/zyx-tw/ui/commit/6d9c1aeee369af2221b0eb303e54838daa650f42))
* **ui:** the star map and the note map join the registry ([#232](https://github.com/zyx-tw/ui/issues/232)) ([2b856aa](https://github.com/zyx-tw/ui/commit/2b856aa004caadb4792e3b1aaa6dd7d3223ea294))
* **ui:** translucent dialog, field frames match the dialog frame ([#237](https://github.com/zyx-tw/ui/issues/237)) ([1ae65f7](https://github.com/zyx-tw/ui/commit/1ae65f773ee9e7269ad343e3b06731d646ca6f77))
* **ui:** tv, star-field, hero and rows join the registry ([#230](https://github.com/zyx-tw/ui/issues/230)) ([e828391](https://github.com/zyx-tw/ui/commit/e828391fc5fd7e368fec5322f2cea91b4047f5f1))
* **ui:** ui.zyx.tw on the four corners, five new registry items, agent surfaces ([#50](https://github.com/zyx-tw/ui/issues/50)) ([d2e06b0](https://github.com/zyx-tw/ui/commit/d2e06b0523dbc05348b8ed154cff43a3770c5ad5))
* **ui:** usage metadata on every registry item ([#214](https://github.com/zyx-tw/ui/issues/214)) ([f0cf795](https://github.com/zyx-tw/ui/commit/f0cf7955c9e5a03ffcf29fcc7a0b56bbacf671d2))
* **web:** a breadcrumb beside the mark, and drawings that play through their steps ([#170](https://github.com/zyx-tw/ui/issues/170)) ([1ceaa6c](https://github.com/zyx-tw/ui/commit/1ceaa6ce0b0bdcbe62766ce6883d91b201794416))
* **web:** About as a CV: education, experience, publications, projects, awards ([#54](https://github.com/zyx-tw/ui/issues/54)) ([d44697c](https://github.com/zyx-tw/ui/commit/d44697c47b3e78867bff81076098dbfa57d53f7f))
* **web:** add Carrel product story and Made categories ([#87](https://github.com/zyx-tw/ui/issues/87)) ([8ff1fac](https://github.com/zyx-tw/ui/commit/8ff1face6aaff177c900862289bc11b6d76ea42b))
* **web:** add Site, every site under zyx.tw ([#211](https://github.com/zyx-tw/ui/issues/211)) ([4b155ed](https://github.com/zyx-tw/ui/commit/4b155ed42e69563e9b8bbef04e4ebecb3ddca73b))
* **web:** drop the Contact page; the email lives on About ([#56](https://github.com/zyx-tw/ui/issues/56)) ([a7281f7](https://github.com/zyx-tw/ui/commit/a7281f77dd1f3ca3d52befa15332d541c7347fc4))
* **web:** introduce Made and Plump product story ([#75](https://github.com/zyx-tw/ui/issues/75)) ([5ebdffa](https://github.com/zyx-tw/ui/commit/5ebdffab392ac22e6818eb45502368d3ba3a8403))
* **web:** rebuild www.zyx.tw: 3D home, resume About, agent surfaces ([#49](https://github.com/zyx-tw/ui/issues/49)) ([ded8af0](https://github.com/zyx-tw/ui/commit/ded8af0b19825ea2ca04357e03d02de90399ef9e))
* **web:** resume with publications and projects, a shorter Works list ([#51](https://github.com/zyx-tw/ui/issues/51)) ([5c8d4cd](https://github.com/zyx-tw/ui/commit/5c8d4cd1e3f66873dc86645a87d568d2d71169d8))
* **web:** show the GitHub status as git log output ([#137](https://github.com/zyx-tw/ui/issues/137)) ([ebe7000](https://github.com/zyx-tw/ui/commit/ebe70002c731b67a3f70cff764f2c1a31fd9daff))
* **web:** terminal look trial (Sarasa Mono TC, character grid, bracketed nav) ([#124](https://github.com/zyx-tw/ui/issues/124)) ([bb64dac](https://github.com/zyx-tw/ui/commit/bb64dac274a173c086944f456b1f5a09d0dd9540))
* **web:** the TV turns on and changes channel ([#158](https://github.com/zyx-tw/ui/issues/158)) ([dd4e296](https://github.com/zyx-tw/ui/commit/dd4e29699d52abaccc2accf8fb6d2921be4151b8))
* **web:** TV frame ([#149](https://github.com/zyx-tw/ui/issues/149)) ([6aa9be5](https://github.com/zyx-tw/ui/commit/6aa9be5b84050d203b4b87f558cf92a3a957f8c1))
* ZyxUI, the SwiftUI side: shared tokens and the page format drawn natively ([#17](https://github.com/zyx-tw/ui/issues/17)) ([f864927](https://github.com/zyx-tw/ui/commit/f8649278d66947316936d558f70ff0a5585155e0))


### Bug fixes

* **3d:** hold the shape still in the editor and use the shared Maple Mono face ([#221](https://github.com/zyx-tw/ui/issues/221)) ([257b66c](https://github.com/zyx-tw/ui/commit/257b66c71e4eae833d35faaefad554550bec4d6b))
* **agent:** guard publicAgent under Bun, keep evicted dispatchers out of redirects ([#114](https://github.com/zyx-tw/ui/issues/114)) ([c464178](https://github.com/zyx-tw/ui/commit/c464178b5e82f99f151aa3a8c06c58593b1f9765))
* drop the tips on the legal links ([#8](https://github.com/zyx-tw/ui/issues/8)) ([ac78277](https://github.com/zyx-tw/ui/commit/ac78277370c916c4fe16aeb413d001cb9f4c59e6))
* encapsulate TooltipProvider inside Header and Footer ([a0b1fe6](https://github.com/zyx-tw/ui/commit/a0b1fe6c3564b1dbd7eca84f10034a480bef1952))
* good lives at good.zyx.tw, not good.winlab.tw ([854c6b5](https://github.com/zyx-tw/ui/commit/854c6b57d37197e6d9b1dcbf51824768f1c6a6a6))
* one corner radius for every box ([#5](https://github.com/zyx-tw/ui/issues/5)) ([f7d5621](https://github.com/zyx-tw/ui/commit/f7d562110527688574100e1ed39a34661ef7c19f))
* **page-blocks:** keep the gutter when options snap on a phone ([#16](https://github.com/zyx-tw/ui/issues/16)) ([a21b000](https://github.com/zyx-tw/ui/commit/a21b000b496cf9f0ca152c944b22a1692b3afa28))
* **page-canvas:** scrolling inside a block scrolls the block, never the canvas ([#24](https://github.com/zyx-tw/ui/issues/24)) ([0d50fed](https://github.com/zyx-tw/ui/commit/0d50fed74c5ccc06e54c04d2f39bce0a4a7f277c))
* **page-decode:** never write back text that someone else changed ([#18](https://github.com/zyx-tw/ui/issues/18)) ([0b54e84](https://github.com/zyx-tw/ui/commit/0b54e8442c659ed1dcc4fa1f55bc2ffa73afeec0))
* **page:** pictures keep their own proportion, never cut (WIP) ([#31](https://github.com/zyx-tw/ui/issues/31)) ([4ce185b](https://github.com/zyx-tw/ui/commit/4ce185b568fa891e54d641ee54be33df1fa715c1))
* patch all 6 issues from code review ([91b7ad6](https://github.com/zyx-tw/ui/commit/91b7ad64235ac966d1443efb067b6bf2228899ca))
* point the token check at the current layout ([#13](https://github.com/zyx-tw/ui/issues/13)) ([05c9053](https://github.com/zyx-tw/ui/commit/05c905353b2a4b0e7d6368f616b0b1d5eeb7a8e5))
* preserve inherited metadata during locale translation ([#90](https://github.com/zyx-tw/ui/issues/90)) ([4175cc5](https://github.com/zyx-tw/ui/commit/4175cc58a6745f5aa40e9bf75471a831b99ed1d1))
* restore SSR window guard in background.tsx ([fde4b25](https://github.com/zyx-tw/ui/commit/fde4b25ae1a970d2541a0c2332e2525029b2e531))
* **security:** update Next.js to 16.4.3 ([#121](https://github.com/zyx-tw/ui/issues/121)) ([0ef076b](https://github.com/zyx-tw/ui/commit/0ef076bbd9f77bd7adef1aaf4a4531115f107d6d))
* send Brand link to zyx.tw on every app, not the current root ([f0fc19b](https://github.com/zyx-tw/ui/commit/f0fc19b2a46b8a58353b95603703d9ad5fc6b3e5))
* ship the current frame and base CSS from the registry ([#7](https://github.com/zyx-tw/ui/issues/7)) ([a21011a](https://github.com/zyx-tw/ui/commit/a21011a82bba08506f27ee16e1ab09538fc78304))
* **swift:** draw a picture alone on its line in a text block, and take /&lt;page&gt;/&lt;file&gt; paths ([#26](https://github.com/zyx-tw/ui/issues/26)) ([450ee49](https://github.com/zyx-tw/ui/commit/450ee49ebdf01f13ba070cc988d22a70e37109e4))
* **theme:** enforce 80/24/16/14px typography ([#77](https://github.com/zyx-tw/ui/issues/77)) ([4c74eb6](https://github.com/zyx-tw/ui/commit/4c74eb634177faeecf1460374c61c764d84cd148))
* **theme:** frost modal panels as well as their backdrops ([#69](https://github.com/zyx-tw/ui/issues/69)) ([742ea88](https://github.com/zyx-tw/ui/commit/742ea88bf76aa5fd8e889095e6f7b60b248245d4))
* **theme:** move the type scale into cssVars.theme ([#93](https://github.com/zyx-tw/ui/issues/93)) ([4d839eb](https://github.com/zyx-tw/ui/commit/4d839eb492940a224e12dd1ca7471d2700680617))
* **theme:** pair dark sidebar-primary with a dark foreground ([#30](https://github.com/zyx-tw/ui/issues/30)) ([ac96a62](https://github.com/zyx-tw/ui/commit/ac96a6211fa3f8b129629ce97731d78708720670))
* **theme:** restore the 1rem radius ([#76](https://github.com/zyx-tw/ui/issues/76)) ([ea06513](https://github.com/zyx-tw/ui/commit/ea065137f0fcd757c3234985ff48a2e2012e04de))
* **theme:** whiter page background ([#10](https://github.com/zyx-tw/ui/issues/10)) ([4c5e2ce](https://github.com/zyx-tw/ui/commit/4c5e2cea45800e490b1a8211606eef36ab1f016a))
* **ui:** ascii lets the page show through instead of painting a box ([#235](https://github.com/zyx-tw/ui/issues/235)) ([5bfff8b](https://github.com/zyx-tw/ui/commit/5bfff8bbcb6b38e20660d8658ef96b186386ae8d))
* **ui:** calendar day attribute in local time ([#103](https://github.com/zyx-tw/ui/issues/103)) ([b1d5135](https://github.com/zyx-tw/ui/commit/b1d51351cf685625b4b38c8efd83cb775b4e01fc))
* **ui:** centre a tooltip's words by their ink ([#168](https://github.com/zyx-tw/ui/issues/168)) ([a40295e](https://github.com/zyx-tw/ui/commit/a40295e68a8fd7c8ed214501416a10c51374db98))
* **ui:** cn keeps the type scale next to a text color ([#106](https://github.com/zyx-tw/ui/issues/106)) ([132f89e](https://github.com/zyx-tw/ui/commit/132f89e76d34e7c6686375d4c68e21a16b9b1c8d))
* **ui:** drop unused React import from popover and select ([#208](https://github.com/zyx-tw/ui/issues/208)) ([f9a4fe1](https://github.com/zyx-tw/ui/commit/f9a4fe1295de36865a0623c4a59b5d104a53ad96))
* **ui:** every site names itself after the mark, and nav brackets hang outside ([#239](https://github.com/zyx-tw/ui/issues/239)) ([874759b](https://github.com/zyx-tw/ui/commit/874759b30d32d3e640d3539e2e591ef3ff891104))
* **ui:** name zyx as the copyright holder in the corner tip ([#167](https://github.com/zyx-tw/ui/issues/167)) ([da11286](https://github.com/zyx-tw/ui/commit/da11286ef3982bd45a0b4dd0a48e32014cf68a43))
* **ui:** soften the TV frame vignette ([#155](https://github.com/zyx-tw/ui/issues/155)) ([bd3be45](https://github.com/zyx-tw/ui/commit/bd3be4597cf0aadfe3a5cc980872b35736add85c))
* **ui:** ThemeToggle is a LIGHT or DARK text link, not an icon ([#220](https://github.com/zyx-tw/ui/issues/220)) ([09660e8](https://github.com/zyx-tw/ui/commit/09660e8f785d8a7bddbd65e18265d7aa1be4b0d8))
* **web:** align Carrel casting, fullscreen story and Made type scale ([#88](https://github.com/zyx-tw/ui/issues/88)) ([62c98f5](https://github.com/zyx-tw/ui/commit/62c98f5d2963ec729c502c08a198c85d296e05eb))
* **web:** align Made index with the site design ([#85](https://github.com/zyx-tw/ui/issues/85)) ([efbe74a](https://github.com/zyx-tw/ui/commit/efbe74ae49970290a0dc0f696b64beff95054da2))
* **web:** drop the TV frame so the corners sit 12px in like every zyx.tw site ([#236](https://github.com/zyx-tw/ui/issues/236)) ([930a346](https://github.com/zyx-tw/ui/commit/930a346e2b789215ed8996d29ea1b9aaccdf7407))
* **web:** narrow the TV bezel to 16px ([#152](https://github.com/zyx-tw/ui/issues/152)) ([8bae4be](https://github.com/zyx-tw/ui/commit/8bae4be3ec2a65e769b4f8fec26ad4973459f3e6))
* **web:** phones get 16px body text and a names-only Works list ([#67](https://github.com/zyx-tw/ui/issues/67)) ([1efbe8b](https://github.com/zyx-tw/ui/commit/1efbe8b55a69e0cea072a569e4ea294dccce8f3a))
* **web:** scroll inside the TV frame and hold the pond during page swaps ([#150](https://github.com/zyx-tw/ui/issues/150)) ([f36f257](https://github.com/zyx-tw/ui/commit/f36f25732779b00efcc6974c8f0894628a14b8d3))
* **web:** smaller screen corners, stars on the map only, legal pages about zyx.tw ([#210](https://github.com/zyx-tw/ui/issues/210)) ([844b6e7](https://github.com/zyx-tw/ui/commit/844b6e76b3da022710bcf2d6f370c750431e4b62))
* **web:** tint Safari's bars black like the TV bezel ([#151](https://github.com/zyx-tw/ui/issues/151)) ([a88ff02](https://github.com/zyx-tw/ui/commit/a88ff02ee05168a574fbf90583aa7dda5cf75b90))


### Performance

* **ui:** split Maple Mono into a Latin part and a CJK part ([#218](https://github.com/zyx-tw/ui/issues/218)) ([e5b9420](https://github.com/zyx-tw/ui/commit/e5b9420a646aacf83853b22f68a023180ab6e675))
* **web:** lazy load mapbox map below the fold ([#3](https://github.com/zyx-tw/ui/issues/3)) ([f9f190f](https://github.com/zyx-tw/ui/commit/f9f190fb2618792dab8299eae7fecf3f8c9e9b0d))
* **web:** static project previews, server-rendered status, SEO and a11y fixes ([#25](https://github.com/zyx-tw/ui/issues/25)) ([320c69e](https://github.com/zyx-tw/ui/commit/320c69ea76fdf81129ff43e97e2f89deb12325f5))


### Continuous integration

* align with the house repo standard ([#32](https://github.com/zyx-tw/ui/issues/32)) ([5a61e99](https://github.com/zyx-tw/ui/commit/5a61e99b80989e1f9f6f7a42492f229924550857))

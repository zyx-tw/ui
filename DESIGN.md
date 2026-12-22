# Design system: ui.zyx.tw

> One base of tokens and a set of lightweight components, served as a shadcn registry. Every component is our own rewrite on Base UI: only the variants the zyx.tw apps use, only token values.

The look is a terminal on soft white paper: one monospace face on a character grid, bracketed uppercase labels and text that decodes in as a terminal prints it. Everything else follows the current shape of good product UI: rounded controls and windows, hairline outlines and a soft shadow on what floats. White space where a page is calm, rich detail where a page shows something.

This file is the design contract for every zyx.tw app. `bun run theme:check` and `bun run tokens:check` enforce the parts a script can see; the rest is review.

## Architecture

- **One source**: the components live in `registry/zyx/components/ui/`. Other projects install them from the registry as `@zyx/<name>`.
- **One stylesheet**: `registry/zyx/styles/globals.css` holds the tokens, the utilities and the keyframes. The registry's `base` item ships it. An app may add a stylesheet only for its own content, never to restyle a component.
- **The registry**: `registry.json` publishes the same files to projects outside this repo. `shadcn build` writes `public/r/` from it. The `base` item (`registry:base`, `extends: "none"`) carries the tokens, utilities and fonts; `shadcn init https://ui.zyx.tw/r/base.json` sets up a project and registers `@zyx`.
- **In sync by check**: `theme:check` fails when globals.css and the `base` item (plus the components' keyframes and animations) drift. CI also inits a fresh project from the built base, adds every component and builds it.
- **Components import each other relatively** (`./button`), so the files work both here and in a project's `components/ui`. `cn` comes from `lib/utils` (`../../lib/utils`), which extends the `cn` package so the five type sizes survive next to a text color.

## Tokens

### Color

Warm neutrals on one fixed soft white theme. The only chroma on screen is `mark`, `destructive`, the data hues and content itself (photos, 3D scenes, the koi pond).

| Token                                 | Use                                      |
| ------------------------------------- | ---------------------------------------- |
| `background` / `foreground`           | The page and its text                    |
| `primary` / `primary-foreground`      | The main action                          |
| `muted` / `muted-foreground`          | The one neutral fill, and secondary text |
| `destructive`                         | Errors and deleting                      |
| `border` / `input` / `ring`           | Lines, control outlines, focus rings     |
| `data-low` / `data-mid` / `data-high` | Marks that encode a value, low to high   |

There is no `secondary`, `accent` or `card` (they duplicated `muted` or `background`), no `popover` or `overlay` (windows are `background`), no `sidebar-*` (the chrome is the four corners) and no `chart-*` (charts use the colors above).

- **Data hues, never chrome**: `data-low` (green), `data-mid` (amber) and `data-high` (red) color only a mark whose color is the value: a meter's fill, a chart's line by height, a status dot. Frames, labels, numbers and controls stay grayscale, and the value is always written too, so the hue is never the only label. `tokens:check` rejects them, Tailwind palette colors (`bg-gray-500`, `bg-black`) and color literals. The few literals that are content rather than chrome (Open Graph images, a scene's background color) are waived file by file in `scripts/check-tokens.mjs`, each with its reason.

- **The star's light is content**: `lib/film-colors` holds the six sets of colors that light the star on www.zyx.tw, and the grain over it. Only a picture drawn in that light uses them, never chrome; text over it keeps 4.5:1 at every moment of the loop.
- **One theme, soft extremes**: there is no dark theme and no switch. The page is a near-neutral soft white (`oklch(0.993 0.001 90)`) with ink text (`oklch(0.24 0.012 60)`), about 15:1 (WCAG AAA asks for 7:1). No pure white, no pure black. The `dark:` variant stays bound to a `.dark` class nobody sets, so it never matches, not even under a dark OS setting.
- **Primary is the text color**: `primary` equals `foreground` and `primary-foreground` equals `background`, so the main action is an inverted block, as a terminal highlights.
- **Muted text at 4.5:1**: `muted-foreground` reaches at least 4.5:1 on `background` and `muted` `oklch(0.5 0.01 70)`. Readable text never goes lighter (no `text-muted-foreground/50`); disabled controls are the only exception.
- **Focus is the text color**: `ring` equals `foreground`, so focus is a box in the text color, not a soft gray ring.
- **Lines are ink at low opacity**: `border` is the text color at 12% and `input` at 18%, so every line stays the same hue as the text on any fill.
- **Links thicken, tabs invert**: a link in running text (`terminal-link`) keeps a 1px underline and thickens it to 2px on hover; keyboard focus adds a 2px ring. The active tab is a pill in `foreground` with `background` text, and it slides. Selected text takes the ink at 15%.

### Type

Five sizes by role, the same on phones and desktops. Tailwind's own sizes are cleared (`--text-*: initial`), so `text-sm` and friends do not exist.

| Utility        | Size    | Use                                                                     |
| -------------- | ------- | ----------------------------------------------------------------------- |
| `text-display` | 80/80px | One oversized value per page: the time app's clock, a tool app's result |
| `text-headline` | 40/48px | The page title, one per page, tracked tight                            |
| `text-title`   | 24/32px | Dialog and sheet titles                                                 |
| `text-body`    | 16/26px | Everything else: body, controls, tables, corners, section headings      |
| `text-caption` | 14/20px | Timestamps, counts, code, chart axes                                    |

- **Hierarchy by weight and color**: 400 for text, 500 for titles, section headings, labels and buttons. Secondary text is `text-muted-foreground`.
- **CSS** may only name the scale: `font-size: var(--text-body); line-height: var(--text-body--line-height)`.
- **One face**: Maple Mono NF CN sets everything, text, headings and code alike (`font-sans`, `font-heading` and `font-mono` are the same stack). Every glyph keeps its cell (0.6em), a Han character two, so text lines up on a character grid and digits never shift. The files are subset to Latin, symbols, box drawing and the Han characters the apps use (`registry/zyx/fonts/README.md`); other Han characters fall back to Noto Sans TC. Projects outside this repo load the same files from `https://ui.zyx.tw/fonts/`. That stylesheet also covers every other Han character in the face, in slices a page downloads only when its text needs them, so data in Chinese is set in the same face.
- **Real styles only**: 400 and 500 (Maple's SemiBold) only, never synthesis, and no italic.
- **Labels in capitals**: corner links (header and footer alike, and MENU) and section headings are uppercase (`SectionTitle`), and so are tooltips. Body text keeps its own case.
- **No content exceptions**: Markdown, code, charts and notices use the same five sizes; change wrapping and layout instead.

### Corners, frames and shadow

Four radii on one ladder, nested: a box inside another box takes the outer radius less the gap between them, so their corners stay concentric. `tokens:check` rejects any other `rounded-*` and any border-radius literal.

| Utility           | Radius | Use                                                                                                   |
| ----------------- | ------ | ----------------------------------------------------------------------------------------------------- |
| `rounded-window`  | 26px   | A padded window: the choice card (its 10px rows 16px in), dialogs and alert dialogs                   |
| `rounded-control` | 14px   | Every other box: buttons, fields, toggles, menus and popovers, bubbles, code blocks, skeletons, calendar days |
| `rounded-inner`   | 10px   | A box 4px inside a control-radius box: menu rows, the composer's send button and chips, the checkbox (14px less 4px) |
| `rounded-tile`    | 6px    | A box 4px inside an inner-radius box: an attachment's media tile (10px less 4px)                       |
| `rounded-full`    | pill   | Switches, sliders, progress, badges, avatars, reactions, the active tab                                |

`--radius` is 14px for libraries that read it. `rounded-none` clears a radius a library sets.

- **Nest by the gap**: put a box 4px inside a control box and give it `rounded-inner`; a window whose inner rows sit 16px in takes `rounded-window`, and a dialog, padded wider, takes the same. A chip's media tile sits 4px inside the chip with `rounded-tile`, the same 4px on every side.
- **Frames are a 1px line**: `FrameEdges` draws the outline of every window and field as a 1px line in its text color, `inset: 0` on the parent, with `border-radius: inherit`, so a component sets its radius once on itself. A sheet draws the one vertical edge that faces the page (`FrameSide`).
- **Who draws one**: every layer-2 window, every field (input, textarea, input group, select and combobox triggers, the command input) and the outline button.
- **Colors**: windows `border`, fields `input`; focus turns a field's line to `ring` (the text color), invalid to `destructive`; the outline button lights to `foreground` on hover.
- **Labels on the edge**: `Frame` (and `FrameEdges`) take a `label` for the top edge and a `detail` for the bottom right, in caption size on the page color, as a terminal dashboard titles a panel.
- **What floats casts a shadow**: layer-2 windows take `shadow-window`, two soft layers tinted with the ink. Nothing on the page casts one.

### Motion

| Utility             | Duration       | Use                                                                                    |
| ------------------- | -------------- | -------------------------------------------------------------------------------------- |
| `duration-state`    | 150ms, strong ease-out | A control changing state: hover, focus, press, check, switch, the tab highlight |
| `duration-overlay`  | 200ms, strong ease-out | Something appearing or leaving: dialogs, menus, popovers, tooltips, the mark mirroring |
| `enter-row-<n>`     | n × 25ms delay | The page's staggered entrance (`enterRow`, below)                                      |
| `animate-cursor`    | 1s, stepped    | The block cursor at an idle prompt (`Cursor`): on for half a second, off for half      |
| `Spinner`           | 90ms steps     | Waiting with no measure: a 3 by 3 LED panel, its lit pixel running the edge            |
| `Skeleton`          | 1.6s ease-in-out | Content on its way: a muted block breathing between full and half opacity |
| `Progress`          | 200ms per change | Waiting with a measure: a pill track that fills smoothly                  |
| `transition-column` | 300ms          | The column easing its width between breakpoints                                        |

- **Page entrance: text decodes**: every app mounts `PageDecode` (`@/components/page-decode`) once in its root layout. A page's text starts scrambled and resolves left to right, 50ms per character (a long line within 600ms), row by row 25ms apart in document order, counting the top corners as row 0: the title is row 1, the subtitle row 2, each block after them one row further. The bottom corners come in at row 15 (375ms). Scrambled glyphs keep each character's cell (Han glyphs for Han characters), so nothing moves. Use `enterRow(n)` and `enterFooter` from `@/lib/layout`; the decoder reads the row from the class.
- **Page exit: text scrambles**: following a link within the app first scrambles the page being left over 200ms, from the end of each line, then the next page decodes in. Something that draws its own characters (www.zyx.tw's ASCII mark) listens for `LEAVE_EVENT` and scrambles with the page.
- **Both directions alike**: every animation runs the same way in and out: what zooms in zooms out, what fades in fades out, at the same duration. A select menu that sits over its trigger only fades, opening and closing.
- **Entrances never move layout**: they change glyphs, opacity, masks, transforms and color only, so CLS stays 0.
- **Windows grow in from where they open**: menus, popovers, tooltips and dialogs fade in while they scale from 96% to 100% from their origin, and leave the same way, at `duration-overlay`. A select menu that sits over its trigger only fades. Toasts slide up from the bottom edge with Sonner's own motion. A tooltip opened while another is still up (`data-instant`) appears at once.
- **One ease**: every transition uses `cubic-bezier(0.22, 1, 0.36, 1)`, fast at the start with a long soft landing, as Stripe and Link move.
- **Never wait on the effect**: a click, a tap or a key while a page decodes shows it whole at once, and a link followed from the keyboard skips the scramble out.
- **A press sinks**: a held button darkens its fill and scales to 98%; nothing inverts.
- **Reduced motion covers everything**: our animations sit behind `motion-safe:`, and globals.css cuts every animation and transition to 1ms under `prefers-reduced-motion: reduce` (1ms keeps the end events Base UI waits for).
- `tokens:check` rejects other durations (`duration-300`) and delays.

## Layers

The interface is flat and has exactly two layers.

| Layer     | What lives there                                                                                                                   | Surface                                                                                                                                                           |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Page   | Everything on the page when it loads: titles, text, lists, tables, forms, demos                                                    | None: no borders around groups, no shadows, no card backgrounds                                                                                                   |
| 2. Window | Anything called up over the page or a working surface: dialog, alert dialog, sheet, menus, popovers, tooltips, toasts, the toolbar | A window: opaque `bg-background`, `rounded-control`, a 1px frame in `border` and `shadow-window`. Dialogs and alert dialogs are `bg-background/80` over their own 12px blur, so the page shows through them faintly and less than through the backdrop. Backdrops behind dialogs and sheets are a 12px blur alone with no tint |

- Group page content with spacing and, where a line helps, a divider (`border-t` / `border-b`). Never wrap a group in a frame. `tokens:check` rejects `shadow-*` and a whole `border` in page code; only the components draw layer 2.
- **The canvas is the exception**: on a page canvas (`page-canvas`, the dev.zyx.tw page drawn as blocks and the lines between them), each block is a card: a 1px frame in the ink at 40%, `rounded-control`, its title on the top edge as `Frame` labels a panel, over a dot grid of the `border` color every 24px. A frame there is what makes a block one thing a line can reach. Still no shadow, and the same page drawn as a list (a phone, a reading page) has no cards. `tokens:check` waives the frame rule for that file alone.
- Controls keep their own outline: inputs, selects and outline buttons are controls, not containers.
- Tooltips are small windows like the rest, in capitals, on one line as wide as their words (they never wrap).
- A form either is the page (layer 1, no frame) or is called up in a dialog. Short edits go in a dialog.
- Every pick-a-value control (select, combobox) looks like an input when closed: they share `fieldTriggerClassName`.

## Layout

A page is one centered column on a 4px grid, framed by the four corners of the viewport, and the spacing between its parts moves in steps of 20px.

- **4px grid**: every spacing and size is a multiple of 4px; line heights may take a 2px half step (body 26px). Half steps of 2px are also for optical corrections and the inside of controls.
- **Rhythm: air between parts, tight inside**: the top of the page to the title `pt-44` (176px), the hero to the content `pb-32`. The body's spacing grows with the gutter, from the layout's tokens: rows of a list `gap-y-(--row)` (16px, 20px from lg up), a heading to what it heads `mt-(--lead)` (24px, 32px), groups of short rows `gap-y-(--group)` (56px, 64px), blocks `mt-(--block)` (96px, 128px), and running text on `--text-leading` lines (28px, 30px; `page` sets it). Inside a part the spacing stays tight: 12px from a title to its subtitle, list rows `py-3`.
- **Spotlight pages**: a page about one thing (a component page on ui.zyx.tw, a result) centers its content on both axes in the column and falls back to scrolling from the top when it is taller than the viewport.
- **One column**: `column` from `@/lib/layout`, 576, 768 and 1024px wide with the gutter (`--gutter`: 20px on a phone, 32px from lg up), the same inset the corners have on all four sides, so on a phone the text starts under the mark. `page` adds the 176px top and 144px bottom space. The column stays centered on every page below the home, on a wide window too: content does not move to a left axis under the mark or the breadcrumb.
- **Four corners**: the chrome of every app is four fixed corners, one gutter (`--gutter`, 20px on a phone and 32px from lg up) in from the viewport's corners on all four sides, 16px between items, header and footer both `text-body`, links in capitals (`cornerLink`). A page nav marks the current page in brackets, `[WORKS]`, with `CornerLabel`; the brackets hang outside the label, invisible on the other labels, so the last label's text lines up with the corner's edge; on the last label's own page the label moves in by its bracket (`corner-nav`), so what is drawn ends above the copyright on every page. The nav takes `gap-7`; in the folded MENU panel they join the line instead, so the panel keeps the same room from the drawn ink, brackets included, to its frame on all four sides. Top left is always the zyx mark (to www.zyx.tw; to `/` on www.zyx.tw itself), which mirrors itself on hover. A site with a client-side router passes its link component as `link`, so the mark and the path change the page without a reload. Beside it goes the path to the current page as a breadcrumb, `/ WORKS / AINTERN` (`trail`): every step but the last is a link, and on a phone only the last step shows. www.zyx.tw's home has none; every other site starts its trail with its own name, `/ GOLEM`, linking to its home once a page is below it. Top right holds the page nav and the page's function buttons. Every item there is a text link in the corner link style (`cornerLink`), never an icon button: a signed-in app shows `Logout` and nothing else it can do without. Bottom left is Privacy and Terms and nothing else (`LegalLinks`). Bottom right is the copyright. They come from `@/components/corners`, published as `@zyx/corners`; an app leaves a corner empty rather than filling it with something else. An app's own working surface is content, not chrome: Plump's toolbar stays at the bottom center of its canvas.
- **TV frame**: opt in with `tv` on `<html>`: a 16px black bezel, a screen with 16px round corners (`--screen-radius`), a dark glow at the screen's edge and faint scanlines; the corners then sit one gutter in from the screen. No zyx.tw site wears it, so every site's corners sit one gutter from the viewport.
- **Corner tips**: an item in a corner can carry a tip (`CornerTip`) that says what its label leaves out; it never restates a text label. Tips open at once, toward the page; touch never opens them. The links in a folded MENU show no tips: the open panel already says where each goes.
- **Wide screens: clear overlays**: where the page's column clears the corners (a wide screen), all four corners stay fixed and clear, and the page scrolls under them. `useColumnUnderCorners()` measures it, and its result is `scrolls` on both `TopCorners` and `BottomCorners`; it is measured, not a breakpoint, because a corner's width changes with its trail.
- **Narrow screens: top fixed, bottom scrolls away**: where the column runs under the corners, the top corners stay fixed, so the mark and the nav are one tap away anywhere on the page. They sit on a band of frosted glass (`h-corner-band`: the gutter, a 24px line and the gutter again), as on ui.winlab.tw: solid `background` behind the corner text, so text passing under it never shows through, then a fade with a 12px blur over its last fifth. Its top edge stays solid, because Safari 26 on iPhone tints its status bar from a fixed layer at the top edge and a clear one leaves a seam. The bottom corners are the page's last line instead (`scrolls` on `BottomCorners`, in a `flex min-h-dvh flex-col` page): Safari draws the page under its floating toolbar, so a fixed layer at the bottom of scrolling content leaves a seam there. A page with in-page links sets `scroll-pt-corner-band` on `<html>`, so a target lands below the band. Pages that fill the viewport keep all four corners fixed, with no band.
- **Menu only on a phone**: the nav stays short enough to fit beside the mark; where a trail needs the room on a phone, `foldNav` folds it behind one MENU link.
- **Page title and bar color**: the home's title is the site's name alone (`zyx.tw`), every other page `<Page> | <Site>` (a `title.template`), and `og:title` follows. `themeColor` is the page's `background`, so Safari's bars take the page color on every page, whatever is fixed at the top.
- **Stable gutter**: the site's `<html>` sets `scrollbar-gutter: stable` (one edge), except tool apps that fill the viewport.
- **Secondary columns fold away on phones**: an aside that does not fit beside its item on a phone is `max-sm:sr-only` rather than wrapping under it.
- **Rows are exactly their content's height**: a control alone on its row sits in a flex or block box, never in a line box.
- **A readable line, on any window**: running text (paragraphs, messages, descriptions) stops at `max-w-measure` (72ch: 36 CJK or 72 Latin characters of Maple Mono), even where the column is 1024px. The task audit checks it at 1920px.
- **Sizes come from one place**: a shared component takes its spacing, sizes, gaps and widths from the tokens, never from a literal (`p-[18px]`, `style={{ width: 640 }}`). A value that differs by screen comes from a breakpoint or a container query in the token or the layout helper, not from the component.

## Input methods

Touch, a pointer, a hardware keyboard and an input method each get handled on purpose, and tested.

- **Enter while composing does not submit**: a field that submits on Enter returns early when `event.isComposing || event.keyCode === 229`. Safari sends the Enter that confirms a CJK candidate with `isComposing` false, and `keyCode` 229 is its only mark.
- **The field grows with the composed text**: a growing field (`field-sizing-content`) sizes on the text being composed too, before `compositionend`.
- **Hover is never the only way**: anything a hover shows also shows on focus and on touch.
- **Touch targets are at least 40px**: enlarge a small control with padding and an equal negative margin.
- **The software keyboard does not cover the field**: a field fixed to the bottom of the screen sits above the keyboard (`interactive-widget=resizes-content` or the `visualViewport`), and inside the safe area.

## Lines and optical alignment

- **Lines only where they carry meaning**: a line bounds a layer-2 surface or separates groups. It is 1px of `--border` (the ink at 12%).
- **Frames carry focus**: a field shows focus by coloring its frame, so focusing moves nothing.
- **Offsets live at the call site**: nudges such as `-ml-1` or `-m-3` depend on the surrounding layout, so they go in the caller's `className`, never inside a component. An icon button in a text row takes its icon inset back on every side (`-m-3` on a 40px button with a 16px icon), so layout sees only the icon.
- **Menus follow their trigger**: a menu opens 4px under its trigger. A select menu is as wide as the trigger plus its padding (`w-menu`); a combobox menu keeps the popover's width and grows to the trigger's when that is wider, so a short trigger never truncates the options.

## Lists

- Rows are separated by dividers (`border-b`), never framed: no card per row, no border around the list. A row's text lines up with the page's left edge.
- Row actions follow how many there are:

| Actions on a row | Shape                                                                                    |
| ---------------- | ---------------------------------------------------------------------------------------- |
| One or two       | Ghost icon buttons, each with a tooltip naming the verb ("Edit", "Delete")               |
| Three or more    | One `⋯` button opening a `dropdown-menu`; the destructive action last, after a separator |

- A delete button stays muted on the row. Red belongs to the confirmation that follows, not to the trigger.
- Every action that cannot be undone asks first, in an `alert-dialog`. Its confirm button names the verb ("Delete", "Revoke"), never "OK" or "Confirm".

## Status and categories

The chrome is grayscale, so a badge tells states apart by fill, not by hue. A category (a kind, a tag, a group) never looks like a state.

| What it is                       | Badge         |
| -------------------------------- | ------------- |
| Open, active, running, done      | `default`     |
| Waiting, closed, inactive, draft | `muted`       |
| Rejected or failed               | `destructive` |
| A category or tag, not a state   | `outline`     |

- Each app maps its status values to these variants in one place, next to the status labels, and every page reads that map.
- A status that only applies to some rows shows nothing on the others; do not add a "normal" badge.

## Components

`registry/zyx/components/ui/`, published as `@zyx/<name>`:

- **Groups**: each item's first category in `registry.json` is its group on ui.zyx.tw (`lib/docs.ts` orders them); a new item needs no list edit.
- **Layout** (`registry:component`, in `registry/zyx/components/`): corners (with corner-tip and zyx-mark), page-decode, section-title, shell
- **Blocks** (`registry:block`, in `registry/zyx/components/`): confirm-dialog, empty-state, error-state (a load that failed: "Couldn’t load machines" in `destructive`, or "You are offline", and Retry; the raw error goes to the log), status-page (a shell session: the failed command, the title as output, the way out, an idle cursor; every 404 is `cd <RequestedPath />`). A block serves one purpose and fixes its copy pattern; a component is a part with no purpose of its own. Blocks have no description slot. A site in another language passes its own words instead: `text` on empty-state and error-state (plus `offlineText`, `clearLabel`, `retryLabel`), `cancelLabel` and `pendingLabel` on confirm-dialog; English stays the default.

Contract for every component:

1. **Only what an app uses**: one button height (40px) with sizes `default` and `icon`; variants are added when an app needs one, not ahead of time.
2. **Tokens only**: no arbitrary values (`rounded-[10px]`), no palette colors, no literals, no inline styles. Arbitrary variants (`data-[state=open]:`, `[&_svg]:`) are fine.
3. **`data-slot`** on the root element, so consumers and the overlay styles can target it.
4. **Built on Base UI**: compose with the `render` prop, not Radix's `asChild`.
5. **Reduced motion respected**, through `motion-safe:` or the global rule.
6. **Keyframes travel with the item**: a component that animates puts its keyframes in the item's `css` and its `--animate-*` in `cssVars.theme`, mirrored in globals.css (`theme:check`).

Per item:

- `scramble-text`: glyphs resolve left to right at `speed` ms per character (50) on `trigger` `mount` or `in-view`. The final text stays one untouched text node, painted transparent while an `aria-hidden` overlay draws one cell per character, pinned to that character's measured box before paint, so line breaks, size and the accessible text never change. The server text is held invisible for at most 1.5s until the client starts; reduced motion shows the text at once.
- `mask-reveal`: a feathered mask three times the element's width sweeps from 100% to 0% over 600ms with `cubic-bezier(.16,1,.3,1)`. The delay comes from an `enter-row-<n>` class on the same element (`rowDelay(n)`), so it keeps time with the row fades. The mask exists only inside the keyframes, so focus rings and shadows are intact afterwards.
- `chart`: series colors are `primary`, `muted` (muted-foreground) or `destructive`, set per key in the config and reaching Recharts as `--color-<key>`. Lines are 2px, the grid is horizontal only, and two series always come with `ChartLegendContent`, so color is never the only label. More than two series to tell apart by color means small multiples or a table.
- `glyph-chart`: `BrailleChart`, `Sparkline`, `Meter` and `BlockColumns` measure their container in character cells and fill its width, so they line up with the text grid. `tone="heat"` shades by value with the data hues; the default is the foreground.
- `ascii`: a canvas that redraws any source (image, video, camera, canvas or a field function) as cells, with a WebGL pass for bloom, a chromatic split, scanlines and glitch. Glow is allowed here only: it is the phosphor of the picture, not a shadow on chrome. Pass `sharedField` around an expensive field so several canvases render it once per frame. Without WebGL it draws the cells with no effects.
- `context-menu`: the `dropdown-menu` window, opened at the pointer by right click, a long press on touch, or Shift+F10 and the Menu key under the focused element. It repeats actions that a visible control also offers, so a touch screen and a keyboard always have a way: a row's menu repeats its `⋯`, an area's menu repeats its buttons.
- `window`: a floating window over the page that does not block it, opened from a link or a button. It is a layer-2 window (opaque, `rounded-window`, `FrameEdges`, `shadow-window`) with a title bar: the title, then Maximize and Close as ghost icon buttons. Its edge is `muted-foreground` at 40%, not the border token, so it shows on a dark page too. Drag the bar to move it, always inside the viewport; Maximize, or a double click on the bar, toggles between its own size and the whole viewport. It opens beside what opened it, never over it: below or above the trigger and lined up with it, narrower when that room is short (an image keeps its ratio, so it gets shorter), and to the side last. `ImageViewer` takes the image's `width` and `height`, so its window opens at the image's ratio and no taller than about 70% of the viewport; `WebViewer` does the same at 16:9. Several can be open, and the one touched or focused comes to the front. Esc closes the window with focus, or the front one; focus returns to the trigger. On a phone it opens small in the middle, 16px in from the sides and as tall as its content up to 60% of the viewport, past which its body scrolls, and stays clear of the top corners and, by the same height, of Safari's toolbar; the bar drags it by touch, the body scrolls inside it without moving the page, and Maximize fills the screen. Under reduced motion it opens and maximizes at once. Windows that should outlive a page come from `WindowProvider`, mounted once in the root layout with `viewers`, a table of kind to component (lazy where heavy; `ImageViewer` and `WebViewer` ship with it). `useWindows().open({ kind, title, props })` takes plain data with no functions, so a descriptor can live in a site's content or a URL; the window knows only its frame, and the same descriptor brings its open window to the front instead of opening another. While a window is dragged its body takes no pointer events, so an iframe or a canvas inside never swallows the drag, and maximizing fires a `resize` event so such content measures again.
- `window` skins: `skin` on `WindowProvider`, a descriptor or `WindowContent` swaps the frame for one of two desktops of 2002. `skin="xp"` is a blue title bar window in the style of an early 2000s desktop: a gradient bar with rounded top corners and a bold white title, Minimize, Maximize and a red Close, a 3px blue frame and a beige body. It is drawn in CSS and inline SVG only (colors after XP.css, MIT, a step softer so they do not glare on a black page), ships no bitmaps or fonts and names Tahoma and Trebuchet MS only as system fonts. It is the one window allowed off the tokens, for contrast with the page; viewers inside do not change, but the page colors under the window are reset to the beige body. Minimize rolls the window up to its title bar (the button reads Expand to unroll it). Windows behind the front one dim their bar. On a phone it is the same small window. Under the XP skin the body has no padding and everything in it is square, so content sits flush in the frame. A viewer puts its controls (page numbers, an open link) in `WindowFooter` with `WindowAction`: plain keeps the site's own classes, xp draws a status bar of push buttons.
- `window` dock: on a phone, where the corners fold the nav behind MENU and get `dock={useWindowDock()}`, Minimize on an xp or aqua window flies it into MENU instead of rolling it up. MENU counts what it holds in the same type (`MENU 1`) and lists each window by its title under the nav, after a hairline: a pick flies it back to where it was, at its size, and × closes it. Under reduced motion it only fades. A docked window stays open, hidden and inert, out of the front-to-back order; a wider screen brings it back. On a wide screen Minimize still rolls the window up. The aqua buttons always show their marks on a touch screen, and on a phone each is a 33 by 41px target.
- `window` link: `link: { label, href }` on a descriptor or `WindowContent` puts one link out at the right end of the title bar (the source, the full page), opened in a new tab. Plain draws it as a corner link, xp as bold white bar text, aqua as a small pill button. It never starts a drag.
- `window` aqua: `skin="aqua"` is the 2002 Mac window, after measured screenshots of that system: a 23px title bar of 4px pinstripes on a light gradient with the title centred, three 13px gel buttons on the left (Close, Minimize, Zoom, in that order) that show their marks while the pointer is over the bar, a 6px top radius, square bottom corners, a soft shadow and a white body. Windows behind the front one turn their buttons grey and their title faint. Footer actions are pill buttons, and the current one is the blue gel default button. Same rules as xp: CSS and our own SVG only, Lucida Grande named as a system font, behaviour unchanged. www.zyx.tw uses it.
- `window` trail: `trail` on an xp window (or its descriptor) stamps a full copy of the window at each frame of a drag, newest on top, never fading, as a desktop that stopped repainting did. At most 200 copies sit on one layer over the page and under every window, `aria-hidden` and inert, with media left out. They clear when the drag ends, or with `trail="stay"` at the next press. Off under reduced motion.
- `WebViewer` and PDFs: a `.pdf` address opens fit to the window's width (`#view=FitH&navpanes=0&zoom=page-width`) with no thumbnail column, and the browser's viewer refits as the window resizes.
- `sonner` notify: `notify({ title, body, icon })` shows a corner notification at the bottom right: a title bar with an icon slot and Close, then one line. It stays 5 seconds, stacks with the others and slides up with Sonner's own motion. It is a window like a toast.
- `screensaver`: after `idle` seconds without input it covers the page in black and bounces and turns its children, like an old 3D text screensaver. Any input ends it. It waits while the tab is hidden, a field has focus or a video plays, never starts under reduced motion, and the layer is `aria-hidden`, so a screen reader keeps the page. `active` and `onActiveChange` start it on demand. `useScreensaver(ref)` is the same screensaver in place: the element keeps its size and moves from where it is in a random direction, bouncing off the screen edges, while the root carries `data-screensaver` and everything marked `data-screensaver-hide` fades out; input glides it back.
- `toolbar`: a window of 40px controls over a working surface, 4px around them.
- `page-decode`: see Motion. Text inside a `scramble-text` is left to it; text nodes of symbols alone (an ASCII frame) are left to their owners.
- `composer`: one framed row, the field and a 40px send button. The field grows to 12 lines (`max-h-80`) and then scrolls inside itself. With a pointer, Enter sends through the form and Shift+Enter breaks the line; on a touch keyboard return breaks the line and the button sends. Enter while an input method composes never sends. Pressing send keeps the field focused, so a phone keeps its keyboard up.
- `choice-card`: what an agent asks, or a permission it needs, in the composer's place until it is answered. It is a window (it stands over the transcript). Options are muted rows with a label and an optional second line. A card with one single-pick question answers on a tap and has no send button; `pressed` and `multiple` add the circle or square mark and the card ends in `ChoiceCardActions`. `ChoiceCardDetail` shows the request verbatim (a command, a path) in caption size. The list is named by the title, or by the detail when there is none; several questions in one card each sit in a `ChoiceQuestion`. With marks an option is a radio (`single` on the list) or a checkbox; without, a button that answers. The outline is `FrameEdges`, as on every window.
- `code-input`: a one-time code in title size, upper case, no autocorrect, `autocomplete="one-time-code"`. With `match`, a paste keeps only the last match in the pasted text.
- `banner`: one muted line that asks once, its actions at the end; it leaves when answered. It is not for errors or results (`sonner`).
- `composer` tray and files: `ComposerTray` takes the first line of the frame when it holds something (the `ReplyQuote` being answered on a line of its own, then attachment chips, which wrap) and is gone when empty. Everything in the composer starts on one left line and ends on one right line, both 4px inside the frame: the quote's rule, the chips, the paperclip's button and the send button; the quote's dismiss button ends where send does. Chips nest their inner radius in the frame's control radius, and an attachment's media tile sits 4px inside its chip with `rounded-tile`. `ComposerAttach` is a ghost paperclip that opens the file picker and hands the files to `onFiles`.
- `reaction`: one 32px pill per emoji with its count, muted; the person's own reaction is the inverted pill, and a tap toggles it. An invisible 4px margin makes each pill a 40px target without changing the row. `ReactionAdd` opens the caller's picker. The row follows the message's side.
- `reply-quote`: the message a reply answers, its author in medium weight and its first two lines in secondary text, behind a 2px rule in `muted-foreground`. It sits at the top of the reply's bubble, or in the composer's tray with a button that drops it.
- A reply that is on its way is a `Spinner` beside a muted word in a ghost `Bubble`; there is no separate item.
- `stat`: label and value rows between dividers (`StatList`, `Stat`), the value on the right in tabular digits. A mark that shows the value (`Progress`, `StatusDot`, a `Sparkline`) goes just before it. When both do not fit on one line, the value moves under the label. The page format's `stats` block draws with it.
- `status-dot`: an 8px dot whose hue is a state, `low` (running), `mid` (slow, warning), `high` (failing) or none (stopped, in `muted-foreground`). It carries its label for a screen reader; where the state matters, the row also says it in words.
- `copy-button`: a ghost icon button that copies a value; the icon turns into a check and the label says "Copied" for 2 seconds. `label` and `copiedLabel` take another language; `icon` replaces the copy icon (a key, a terminal). A value that must be fetched first is a function returning a promise: the clipboard write starts inside the click, as Safari requires.
- `claude-code`: a Claude Code session as data, a list of steps (`user`, `tool` with `args` and `result`, `assistant`). Layout, glyphs and wording follow Claude Code 2.1: the welcome block with its logo, the `❯` prompt on a muted row, `⏺ Tool(args)` with `⎿` results, the answer after a dot, the working line with its sweeping verb and the input box. Colors are page tokens, with `mark` for the logo and the working glyph, so it sits on any page theme. It plays while on screen (typing, then each step, then a hold and over again); under reduced motion and before the client starts it shows the finished session, which is always what a screen reader reads and the height the window keeps.
- `claude-code` terminal: `skin="terminal"` draws the same session as a dark terminal window, the way Claude Code looks in a terminal with a dark profile: a title bar with three dots and the directory and program name (or `title`), a dark body and a soft shadow. Like the window's XP skin it leaves the page theme on purpose, for contrast with a light page; it only resets the tokens under it, so the rows are the same code, and the mark is Claude Code's own orange.
- `claude-code` scroll: `scroll` keeps the height the caller gives the window. The session scrolls inside it from the top and follows the newest row while it plays, unless the reader scrolled up; the input box stays at the bottom, as in a terminal. The scrolling area takes focus, so a keyboard can scroll it too.
- `shell`: `Command` (a muted `$ ` prompt, then the command), `Cursor` (a blinking block) and `RequestedPath` (the path a 404 was asked for, filled in on the client).

## Content

Say it once, in as few words as the thing needs. No sentence explains what the screen already shows.

- **Buttons are the verb**: "Save", "Delete", "Login". English UI says `Login` and `Logout`, one word each, and the pair always matches (`Login failed`, `Logged out`); a provider button in a stack keeps "Sign in with Google", "Sign in with Apple" and "Sign in with zyx". alint rule `ui-login-logout` checks it. While it runs, the verb + "ing…" ("Saving…").
- **Titles name the thing or ask the question**: "Receipts", "Delete this receipt?", "Nothing here". A subtitle, where a page has one, adds a fact the title lacks; it never explains the screen.
- **Toasts are the outcome or the reason**, a few words: "Saved", "The file is over 10 MB".
- **No helper text under fields**: the label carries what a field needs; an error goes in a toast.
- **English UI copy**: the public zyx.tw sites write their interface in English (`lang="en"`). An app written for Chinese readers, such as `1909` (`lang="zh-TW"`), writes its UI in Chinese.
- **Spaces between CJK and Latin** (`共 7 個元件`), but not next to full-width punctuation. CJK sentences take full-width marks.
- **Short declarative sentences**: one idea per sentence, in the present tense.
- **One form of address**: "you" in English; in Chinese a site picks 你 or 您 and keeps it.
- **No em dashes**: use a colon, a comma, a period or parentheses.

## Agent surfaces

Every zyx.tw site is written for people and for agents. A static export has no server to negotiate `Accept: text/markdown`, so each surface is a file at its own URL, and `vercel.json` adds the headers.

- **Markdown for every content page**: `/index.md` for the home and `<path>.md` for the others, built from the same data as the HTML, each with YAML front matter (`site`, `url`, `title`, `description`). Agents find it through the `Link` header and `<link rel="alternate">`.
- **`/llms.txt`**: an H1, a summary, "When to use", "How an agent should use it" and links to the Markdown pages.
- **`/agent-instructions.md`**: when to use the site and when not to, the call order and the rules.
- **JSON-LD**: one script says what the site is and what it offers, with `<` escaped.
- **robots.txt and sitemap.xml**: robots allows everything; the sitemap lists the HTML pages.
- **An agent-friendly 404** says nothing is there and where to look next.
- **Privacy statements match what loads**, checked against the browser's network log.

## Agent kit

Web apps with an agent in them (AIntern, the FDE demos) share the server half too. The kit lives in `registry/zyx/agent/`, is published as `registry:lib` items named `agent-*`, and installs into a project's `lib/agent/`. Each file is the app's own afterwards, like a component.

| Item                 | What it gives                                                                                               |
| -------------------- | ----------------------------------------------------------------------------------------------------------- |
| `agent-tools`        | `defineTool` and `createTools`: one registry, `run` for pages, `forChat` for `streamText`, `mcp` for `/mcp` |
| `agent-model`        | `modelConfigFromEnv(prefix)` and `buildModel`: any OpenAI-compatible endpoint, traced, waiting out 429s     |
| `agent-seal`         | `seal`, `open` and `redact`: AES-256-GCM for stored credentials, and scrubbing their values from any output |
| `agent-public-fetch` | `publicFetch`: requests on an agent's behalf reach public addresses only, checked at connect time           |
| `agent-telemetry`    | `registerTelemetry`, `inSpan` and the traced model fetch, to Sensorium over OTLP/HTTP                       |

- **Every action is a tool**: what a person can do on the page goes through the registry, so the chat agent and MCP clients get it with the same parsing, permissions and span. A tool stays off MCP only with `mcpExcludedBecause` saying why.
- **Errors say only what is safe**: a `ToolError` message reaches the person, the model or the MCP client as written; any other error becomes "The tool failed." and its name goes on the span.
- **Mutations announce themselves**: `createTools(tools, { afterMutation })` is where an app sends `pg_notify`, so open pages refresh (nextjs-dev rule 14).
- **Credentials never reach the model**: the model gets a credential's name, a step gets its values from `open`, and whatever comes back goes through `redact`.
- **The server fetches public addresses only**, unless the operator allows a host by name.
- **Spans carry names, ids, counts and timings**, never prompts, file content or credentials.
- **Node.js runtime**: the kit uses `node:crypto`, `node:async_hooks` and undici; route handlers that use it run on Node.js, not the edge.

## Kit

A page written as one HTML file (an interactive page on dev.zyx.tw, a demo with no build) loads `https://ui.zyx.tw/kit/v1.css` and `https://ui.zyx.tw/kit/v1.js` and writes its controls with `Zyx.ui`, the same components built from `registry/zyx/`. It never hand-writes a theme, a color or a font size. `registry/zyx/kit/README.md` has the starter page and the rules. dev.zyx.tw warns when a stored HTML file does not load the kit.

## Adding or changing a component

1. Edit or add `registry/zyx/components/ui/<name>.tsx`. Import siblings relatively.
2. For a new one, add its item to `registry.json` (dependencies, `registryDependencies` by URL, keyframes in `css`) its demo to `components/demos.tsx` and its name to a group in `lib/docs.ts`. The build fails while a component has no group, and each one gets a page at `/<name>` and `/<name>.md`.
3. Run `bun run theme:check`, `bun run tokens:check` and `bun run build` (it runs `shadcn build`).
4. Merge to `main`: Vercel builds and serves `main` only.

## What we explicitly don't do

- **No stock copies.** A component exists once, in `registry/zyx`. Restyling happens in that file, not in a theme override aimed at someone else's markup.
- **No marketing blocks (Hero, CTA, Pricing) in the registry.** Blocks exist for interface patterns that repeat across apps (confirming, empty lists, status pages); page content is composed at the call site.
- **No CSS-in-JS.** Tailwind utilities on tokens; app stylesheets only for content.
- **No color in chrome**, **no header or footer bars** (the top corners' band is the page color fading out, not a bar), **no menu button for a nav that fits** (MENU only folds it on a phone), **no bold for hierarchy**, **no cards on the page** (except blocks on a page canvas), **no shadows on the page**, **no frosted glass** (except the dialog and the top corners' band, above), **no dark theme or theme switch**, **no second typeface.**

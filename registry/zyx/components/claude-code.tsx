"use client"

import * as React from "react"

import { FrameEdges } from "./ui/frame"
import { useReducedMotion } from "../hooks/use-reduced-motion"
import { cn } from "../lib/utils"

// Claude Code's screen as data, for product pages and install guides. The
// layout, glyphs and wording follow Claude Code 2.1 in a fresh config: the
// welcome block, the prompt row, a tool call with its result hanging under
// it, the answer after a dot, the working line and the input box. Colors are
// the page's tokens, so the window sits on any page theme.

/** One line of a session: what the person typed, a tool call, or an answer. */
export type ClaudeCodeStep =
  | {
      type: "user"
      text: string
      /** Each Chinese character's zhuyin, such as { 開: "ㄎㄞ" }: the prompt
       * is typed through the IME, the way a Taiwanese keyboard types it. */
      zhuyin?: Record<string, string>
    }
  | {
      type: "tool"
      /** As Claude Code shows it: "Bash", "Read", or an MCP tool such as
       * "carrel - machine_create (MCP)". */
      name: string
      /** The arguments inside the parentheses, such as `name: "sandbox"`. */
      args?: string
      /** The result rows under the call; Claude Code shows the first few. */
      result?: string | string[]
      /** A failed call: the dot and the result take the error color. */
      error?: boolean
    }
  | {
      type: "assistant"
      /** One string per paragraph row; later rows hang under the first. */
      text: string | string[]
    }

// The pace, in milliseconds: one key, Claude thinking after a prompt, a tool
// running, a pause after each line, and the hold after the last line
// before the session starts over.
const KEY = 70
const THINK = 1400
const RUN = 1200
const READ = 1000
const HOLD = 6000

// Claude Code separates the parts of a status row with a middle dot. It is
// written as an escape: this file draws another program's screen, and the
// house copy rule against the dot applies to our own words.
const DOT = "\u00b7"
const SEP = ` ${DOT} `
// A terminal names its window "<directory> \u2014 <program>", with a dash for
// the same reason.
const TITLE_SEP = " \u2014 "

// ── Rows ──────────────────────────────────────────────────────────────────

// One terminal row. Text wraps the way the terminal wraps it; `indent` is in
// character cells.
function Line({
  indent = 0,
  className,
  children,
}: {
  indent?: 0 | 2 | 5
  className?: string
  children?: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "min-h-5 break-words whitespace-pre-wrap",
        indent === 2 && "pl-cells-2",
        indent === 5 && "pl-cells-5",
        className
      )}
    >
      {children}
    </div>
  )
}

// Claude Code's logo: three rows of quadrant blocks, 9 cells each, as
// Claude Code 2.1.296 prints it. One picture draws every quarter, so cells
// and rows meet without the font's gaps; the characters stay underneath,
// transparent, for copying.
const LOGO = [" ▐▛███▛█ ", "▝▜██████▀", " ▝▝   ▝▝ "]
const QUADRANTS: Record<string, string> = {
  "▘": "1000",
  "▝": "0100",
  "▖": "0010",
  "▗": "0001",
  "▌": "1010",
  "▐": "0101",
  "▀": "1100",
  "▄": "0011",
  "█": "1111",
  "▛": "1110",
  "▜": "1101",
  "▙": "1011",
  "▟": "0111",
}
// Each filled quarter as [x, y] on a grid of 18 by 6 half cells.
const LOGO_QUARTERS = LOGO.flatMap((row, y) =>
  Array.from(row).flatMap((char, x) =>
    Array.from(QUADRANTS[char] ?? "0000").flatMap((on, q) =>
      on === "1" ? [[x * 2 + (q % 2), y * 2 + Math.floor(q / 2)]] : []
    )
  )
)

function Logo() {
  return (
    <div className="relative w-cells-9 shrink-0 text-mark">
      <svg
        aria-hidden="true"
        viewBox="0 0 18 6"
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
        className="absolute inset-0 size-full fill-current"
      >
        {LOGO_QUARTERS.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />
        ))}
      </svg>
      {LOGO.map((row, index) => (
        <div key={index} className="h-5 whitespace-pre text-transparent">
          {row}
        </div>
      ))}
    </div>
  )
}

function Welcome({
  version,
  model,
  plan,
  cwd,
}: {
  version: string
  model: string
  plan: string
  cwd: string
}) {
  return (
    <div className="flex gap-cells-2 pb-5">
      <Logo />
      <div className="min-w-0">
        <Line>
          <span className="font-medium">Claude Code</span>{" "}
          <span className="text-muted-foreground">v{version}</span>
        </Line>
        <Line className="text-muted-foreground">
          {model}
          {SEP}
          {plan}
        </Line>
        <Line className="text-muted-foreground">{cwd}</Line>
      </div>
    </div>
  )
}

// What the person typed, after they pressed Enter.
function Prompt({ children }: { children: React.ReactNode }) {
  return (
    <Line className="mt-5 flex bg-muted">
      <span className="w-cells-2 shrink-0 text-muted-foreground">❯</span>
      <span className="min-w-0">{children}</span>
    </Line>
  )
}

// The dot before a tool call or a reply. U+FE0E and font-variant-emoji ask
// for the text form: without them iOS Safari draws U+23FA as a color emoji.
const BULLET = "\u23fa\ufe0e"

// A tool call: a dot, the tool and its arguments, then the result hanging
// under a ⎿. While it runs the dot blinks and the result says Running….
function Tool({
  step,
  running,
}: {
  step: Extract<ClaudeCodeStep, { type: "tool" }>
  running?: boolean
}) {
  const rows =
    step.result === undefined
      ? []
      : Array.isArray(step.result)
        ? step.result
        : [step.result]
  return (
    <div className="pt-5">
      <Line className="flex">
        <span
          className={cn(
            "w-cells-2 shrink-0 [font-variant-emoji:text]",
            running
              ? "text-muted-foreground motion-safe:animate-cursor"
              : step.error
                ? "text-destructive"
                : "text-data-low"
          )}
        >
          {BULLET}
        </span>
        <span className="min-w-0">
          <span className="font-medium">{step.name}</span>
          {step.args !== undefined && `(${step.args})`}
        </span>
      </Line>
      {running ? (
        <Line indent={2} className="text-muted-foreground">
          {"⎿  Running…"}
        </Line>
      ) : (
        rows.map((row, index) => (
          <Line
            key={index}
            indent={index === 0 ? 2 : 5}
            className={
              step.error ? "text-destructive" : "text-muted-foreground"
            }
          >
            {index === 0 ? `⎿  ${row}` : row}
          </Line>
        ))
      )}
    </div>
  )
}

// Claude's answer: a dot in the text color, then the text; later rows hang
// under it, so a wrapped row lines up under the text, not the dot.
function Reply({ rows }: { rows: string[] }) {
  return (
    <div className="pt-5">
      {rows.map((row, index) =>
        index === 0 ? (
          <Line key={index} className="flex">
            <span className="w-cells-2 shrink-0 [font-variant-emoji:text]">
              {BULLET}
            </span>
            <span className="min-w-0">{row}</span>
          </Line>
        ) : (
          <Line key={index} indent={2}>
            {row}
          </Line>
        )
      )}
    </div>
  )
}

// ── Working line ──────────────────────────────────────────────────────────

// A few of the verbs Claude Code picks from, once per turn, for its working
// line.
const VERBS = [
  "Brewing",
  "Clauding",
  "Cogitating",
  "Concocting",
  "Crafting",
  "Forging",
  "Herding",
  "Mulling",
  "Pondering",
  "Simmering",
  "Tinkering",
  "Wrangling",
]
const GLYPHS = [DOT, "✢", "✳", "✶", "✻", "✽"]

function verbOf(seed: string) {
  let hash = 0
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) | 0
  return VERBS[(hash >>> 0) % VERBS.length] ?? "Brewing"
}

// The working line, as Claude Code draws it: the glyph eases through the dot, ✢✳✶✻✽
// and back every 2 seconds, and a 3-cell highlight sweeps right to left
// across the verb, one cell per 200ms. The parenthesis counts the seconds
// and the tokens.
function Working({ verb, ms }: { verb: string; ms: number }) {
  const glyph =
    GLYPHS[Math.round(((1 - Math.cos((2 * Math.PI * ms) / 2000)) / 2) * 5)]
  const text = Array.from(`${verb}…`)
  const center = text.length + 10 - (Math.floor(ms / 200) % (text.length + 20))
  const seconds = Math.floor(ms / 1000) + 1
  const tokens = Math.floor(ms / 8)
  return (
    <Line className="pt-5">
      <span className="inline-block w-cells-2 text-mark">{glyph}</span>
      {text.map((char, index) => (
        <span
          key={index}
          className={
            Math.abs(index - center) <= 1 ? "text-mark" : "text-foreground"
          }
        >
          {char}
        </span>
      ))}
      <span className="text-muted-foreground">
        {"  "}({seconds}s{SEP}↓ {tokens} tokens{SEP}esc to interrupt)
      </span>
    </Line>
  )
}

// ── Input box ─────────────────────────────────────────────────────────────

// A rule of box-drawing characters, cut at the window's edge the way the
// terminal cuts it at its last column.
function Rule() {
  return (
    <div
      aria-hidden="true"
      className="h-5 overflow-hidden whitespace-nowrap text-muted-foreground"
    >
      {"─".repeat(240)}
    </div>
  )
}

// The input box at the bottom and its status row. `value` is what is being
// typed, `composing` the IME text before the cursor; without either the box
// shows the placeholder, or nothing while Claude is busy.
function InputBox({
  value,
  composing,
  busy,
  placeholder,
}: {
  value?: string
  composing?: string
  busy?: boolean
  placeholder: string
}) {
  return (
    <div aria-hidden="true" className="pt-5">
      <Rule />
      <Line>
        {"❯ "}
        {value || composing ? (
          <>
            {value}
            {composing && <span className="underline">{composing}</span>}
            <span className="bg-foreground text-background"> </span>
          </>
        ) : busy ? null : (
          <>
            <span className="bg-foreground text-background">
              {placeholder.slice(0, 1)}
            </span>
            <span className="text-muted-foreground">
              {placeholder.slice(1)}
            </span>
          </>
        )}
      </Line>
      <Rule />
      <Line className="flex justify-between gap-4 text-muted-foreground">
        <span className="truncate">
          {"  "}
          {busy ? "esc to interrupt" : "? for shortcuts"}
        </span>
        <span className="hidden shrink-0 sm:inline">◐ medium{SEP}/effort</span>
      </Line>
    </div>
  )
}

// ── Playback ──────────────────────────────────────────────────────────────

/** A moment of typing: what is committed and what the IME is composing. */
type Keystroke = { at: number; text: string; composing: string }

const TONES = "ˊˇˋ˙"

// A person's typing: a steady pace with a seeded jitter, so every replay
// looks the same. A character with a zhuyin reading is typed as its sounds,
// shown while composing, and becomes the character on its tone key.
function keystrokes(text: string, zhuyin: Record<string, string> = {}) {
  let state = 1
  const key = () => {
    state = (state * 16807) % 2147483647
    return KEY * (0.7 + (state / 2147483647) * 0.6)
  }
  const out: Keystroke[] = [{ at: 0, text: "", composing: "" }]
  let at = 0
  let typed = ""
  for (const char of text) {
    const reading = zhuyin[char]
    if (reading) {
      let composing = ""
      for (const sound of Array.from(reading)) {
        if (TONES.includes(sound)) continue
        at += key()
        composing += sound
        out.push({ at, text: typed, composing })
      }
    }
    at += key()
    typed += char
    out.push({ at, text: typed, composing: "" })
  }
  return out
}

// What the session shows, beat by beat: a prompt being typed, a tool
// running, or the first `shown` steps on screen. `working` keeps the working
// line up, `turn` is how long ago the prompt was sent and `verb` the turn's
// word for the working line.
type Beat = {
  shown: number
  kind: "typing" | "running" | "shown"
  ms: number
  keys?: Keystroke[]
  working: boolean
  turn: number
  verb: string
}

function beatsOf(steps: ClaudeCodeStep[]): Beat[] {
  const beats: Beat[] = []
  let turn = 0
  let verb = "Brewing"
  const push = (beat: Omit<Beat, "turn" | "verb">) => {
    beats.push({ ...beat, turn, verb })
    if (beat.kind !== "typing") turn += beat.ms
  }
  steps.forEach((step, index) => {
    // Claude keeps working while another of its own steps follows.
    const more = !!steps[index + 1] && steps[index + 1]?.type !== "user"
    if (step.type === "user") {
      const keys = keystrokes(step.text, step.zhuyin)
      turn = 0
      verb = verbOf(step.text)
      push({
        shown: index,
        kind: "typing",
        ms: (keys[keys.length - 1]?.at ?? 0) + 500,
        keys,
        working: false,
      })
      push({ shown: index + 1, kind: "shown", ms: THINK, working: more })
      return
    }
    if (step.type === "tool")
      push({ shown: index, kind: "running", ms: RUN, working: true })
    push({
      shown: index + 1,
      kind: "shown",
      ms: index === steps.length - 1 ? HOLD : READ,
      working: more,
    })
  })
  return beats
}

// The space between the session and the input box. It keeps a short session
// at the top and the input box at the bottom; when the window is too short
// it closes, and the layer's end alignment keeps the newest rows in view.
function Gap() {
  return <div className="min-h-0 flex-1" />
}

// ── Session ───────────────────────────────────────────────────────────────

function Session({
  steps,
  shown,
  running,
  welcome,
}: {
  steps: ClaudeCodeStep[]
  shown: number
  running?: boolean
  welcome?: React.ReactNode
}) {
  return (
    <>
      {welcome}
      {steps.slice(0, shown + (running ? 1 : 0)).map((step, index) => {
        if (step.type === "user")
          return <Prompt key={index}>{step.text}</Prompt>
        if (step.type === "tool")
          return (
            <Tool
              key={index}
              step={step}
              running={running && index === shown}
            />
          )
        return (
          <Reply
            key={index}
            rows={Array.isArray(step.text) ? step.text : [step.text]}
          />
        )
      })}
    </>
  )
}

/**
 * A Claude Code session in a terminal window, scripted as steps. It plays
 * while it is on screen: each prompt is typed into the input box, Claude
 * works, calls its tools and answers, and after the last line the session
 * holds and starts over. Under reduced motion, and before the client starts,
 * it shows the finished session. The finished session is always the text a
 * screen reader reads and the height the window keeps.
 */
export function ClaudeCode({
  steps,
  label,
  version = "2.1.296",
  model = "Opus 5.5",
  plan = "Claude Max",
  cwd = "~/demo",
  placeholder = 'Try "fix typecheck errors"',
  loop = true,
  skin = "page",
  title,
  scroll = false,
  className,
}: {
  steps: ClaudeCodeStep[]
  /** On the window's top edge, such as "claude". */
  label?: React.ReactNode
  version?: string
  model?: string
  plan?: string
  cwd?: string
  placeholder?: string
  /** Start over after the last line; otherwise stop on the finished session. */
  loop?: boolean
  /** `page` draws the session on the page's colors inside a 1px frame;
   * `terminal` draws it as a dark terminal window with a title bar. */
  skin?: "page" | "terminal"
  /** The terminal's title bar; "<cwd> \u2014 claude" by default. */
  title?: string
  /** Keep the height the className gives the window: the session scrolls
   * inside it from the top, follows the newest row while it plays, and the
   * input box stays at the bottom, as in a terminal. Otherwise the window is
   * as tall as the finished session. */
  scroll?: boolean
  className?: string
}) {
  const beats = React.useMemo(() => beatsOf(steps), [steps])
  const still = useReducedMotion()
  const root = React.useRef<HTMLDivElement>(null)
  const [at, setAt] = React.useState<{ beat: number; ms: number } | null>(null)
  const scroller = React.useRef<HTMLDivElement>(null)
  // Whether the scrolling session follows its newest row: it does until the
  // reader scrolls up, and again once they scroll back to the end or the
  // session starts over.
  const follow = React.useRef(true)

  React.useLayoutEffect(() => {
    const el = scroller.current
    if (!scroll || !el || !at) return
    if (at.beat === 0) follow.current = true
    if (follow.current) el.scrollTop = el.scrollHeight
  }, [scroll, at])

  React.useEffect(() => {
    if (still || !root.current || beats.length === 0) return
    let visible = false
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting
    })
    observer.observe(root.current)
    let beat = 0
    let ms = 0
    let last = performance.now()
    let done = false
    let frame = requestAnimationFrame(function tick(now) {
      const dt = now - last
      last = now
      if (visible && !document.hidden && !done) {
        ms += dt
        if (ms >= (beats[beat]?.ms ?? 0)) {
          ms = 0
          if (beat === beats.length - 1 && !loop) {
            done = true
            setAt(null)
          } else beat = (beat + 1) % beats.length
        }
        // Redraw every 50ms while typing or working, else once a beat.
        const cur = beats[beat]
        const quantum = cur?.kind === "shown" && !cur.working ? cur.ms : 50
        const view = Math.floor(ms / quantum)
        if (!done)
          setAt((prev) =>
            prev && prev.beat === beat && Math.floor(prev.ms / quantum) === view
              ? prev
              : { beat, ms }
          )
      }
      frame = requestAnimationFrame(tick)
    })
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [still, beats, loop])

  const welcome = (
    <Welcome version={version} model={model} plan={plan} cwd={cwd} />
  )
  const current = at && !still ? beats[at.beat] : null

  let live: React.ReactNode = null
  let liveRows: React.ReactNode = null
  let liveInput: React.ReactNode = null
  if (current && at) {
    const typed = current.keys?.reduce(
      (shown, key) => (key.at <= at.ms ? key : shown),
      current.keys[0]
    )
    liveRows = (
      <>
        <Session
          steps={steps}
          shown={current.shown}
          running={current.kind === "running"}
          welcome={welcome}
        />
        {current.working && (
          <Working verb={current.verb} ms={current.turn + at.ms} />
        )}
      </>
    )
    liveInput = (
      <InputBox
        value={typed?.text}
        composing={typed?.composing}
        busy={current.working}
        placeholder={placeholder}
      />
    )
    live = (
      <>
        {liveRows}
        <Gap />
        {liveInput}
      </>
    )
  }

  const layers = (
    <>
      {/* The finished session: what a screen reader reads, and the height
          the window keeps while the live layer plays over it. */}
      <div
        className={cn(
          "col-start-1 row-start-1 flex min-h-0 flex-col justify-end overflow-hidden",
          live && "opacity-0"
        )}
      >
        <Session steps={steps} shown={steps.length} welcome={welcome} />
        <Gap />
        <InputBox placeholder={placeholder} />
      </div>
      {live && (
        <div
          aria-hidden="true"
          className="col-start-1 row-start-1 flex min-h-0 flex-col justify-end overflow-hidden"
        >
          {live}
        </div>
      )}
    </>
  )

  // The scrolling session: the finished session stays the text a screen
  // reader reads, and the live one draws in its place while it plays.
  const scrolling = (
    <>
      <div
        ref={scroller}
        data-slot="claude-code-scroll"
        tabIndex={0}
        onScroll={(event) => {
          const el = event.currentTarget
          follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24
        }}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className={cn(live && "sr-only")}>
          <Session steps={steps} shown={steps.length} welcome={welcome} />
        </div>
        {live && <div aria-hidden="true">{liveRows}</div>}
      </div>
      {liveInput ?? <InputBox placeholder={placeholder} />}
    </>
  )

  if (skin === "terminal")
    return (
      <div
        ref={root}
        data-slot="claude-code"
        data-skin="terminal"
        className={cn(
          "flex flex-col overflow-hidden rounded-window text-left font-mono text-caption",
          className
        )}
      >
        <div
          data-slot="claude-code-bar"
          className="relative flex h-10 shrink-0 items-center justify-center px-20"
        >
          <span aria-hidden="true" className="absolute left-4 flex gap-2">
            <span
              data-slot="claude-code-light"
              className="size-3 rounded-full"
            />
            <span
              data-slot="claude-code-light"
              className="size-3 rounded-full"
            />
            <span
              data-slot="claude-code-light"
              className="size-3 rounded-full"
            />
          </span>
          <span className="truncate text-muted-foreground">
            {title ?? `${cwd}${TITLE_SEP}claude`}
          </span>
        </div>
        {scroll ? (
          <div className="flex min-h-0 flex-1 flex-col p-4">{scrolling}</div>
        ) : (
          <div className="grid min-h-0 flex-1 grid-rows-1 p-4">{layers}</div>
        )}
      </div>
    )

  return (
    <div
      ref={root}
      data-slot="claude-code"
      className={cn(
        "relative rounded-control px-4 pt-6 pb-4 text-left font-mono text-caption",
        scroll ? "flex flex-col" : "grid grid-rows-1",
        className
      )}
    >
      <FrameEdges label={label} />
      {scroll ? scrolling : layers}
    </div>
  )
}

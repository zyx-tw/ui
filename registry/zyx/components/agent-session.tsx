"use client"

import * as React from "react"

import { FrameEdges } from "./ui/frame"
import { useReducedMotion } from "../hooks/use-reduced-motion"
import { cn } from "../lib/utils"

/**
 * One exchange with a coding agent: what the person types, the tool the agent
 * calls with its input and output, and the agent's answer.
 */
export type SessionTurn = {
  prompt: string
  tool?: { name: string; input?: string; output: string }
  reply: string
}

// The pace of one turn, in milliseconds: each typed character, the agent
// thinking, the tool running, and the pause before the next prompt. After the
// last turn the session holds, then starts over.
const TYPE = 40
const THINK = 900
const RUN = 1100
const REST = 1800
const HOLD = 6000

// What a turn shows, in order. A turn without a tool skips "tool".
type Beat = "typing" | "thinking" | "tool" | "reply"

type Step = { turn: number; beat: Beat; ms: number }

function stepsOf(turns: SessionTurn[]): Step[] {
  return turns.flatMap((t, turn) => [
    { turn, beat: "typing" as const, ms: t.prompt.length * TYPE + 400 },
    { turn, beat: "thinking" as const, ms: THINK },
    ...(t.tool ? [{ turn, beat: "tool" as const, ms: RUN }] : []),
    {
      turn,
      beat: "reply" as const,
      ms: turn === turns.length - 1 ? HOLD : REST,
    },
  ])
}

/**
 * A coding agent's session in a terminal window, as one conversation that
 * keeps going: each prompt is typed into the input line, the agent thinks,
 * calls a tool and answers, and the log scrolls up. It plays while it is on
 * screen and starts over after the last turn. Under reduced motion, and
 * before the client starts, it shows the whole session at once.
 */
export function AgentSession({
  turns,
  label,
  className,
}: {
  turns: SessionTurn[]
  /** On the window's top edge, such as the agent's name. */
  label?: React.ReactNode
  className?: string
}) {
  const steps = React.useMemo(() => stepsOf(turns), [turns])
  const still = useReducedMotion()
  const root = React.useRef<HTMLDivElement>(null)
  const [at, setAt] = React.useState<{ step: number; ms: number } | null>(null)

  React.useEffect(() => {
    if (still || !root.current) return
    let visible = false
    const observer = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting
    })
    observer.observe(root.current)
    let step = 0
    let ms = 0
    let last = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const dt = now - last
      last = now
      if (visible && !document.hidden) {
        ms += dt
        if (ms >= (steps[step]?.ms ?? 0)) {
          ms = 0
          step = (step + 1) % steps.length
        }
        // Only a new character or a new beat draws again.
        const view = steps[step]?.beat === "typing" ? Math.floor(ms / TYPE) : -1
        setAt((prev) =>
          prev && prev.step === step && Math.floor(prev.ms / TYPE) === view
            ? prev
            : { step, ms }
        )
      }
      frame = requestAnimationFrame(tick)
    })
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [still, steps])

  // The whole session when nothing plays.
  const playing = at !== null && !still
  const current = playing ? (steps[at.step] ?? null) : null
  const typed =
    current?.beat === "typing"
      ? (turns[current.turn]?.prompt ?? "").slice(
          0,
          Math.floor((at?.ms ?? 0) / TYPE)
        )
      : ""

  const log: React.ReactNode[] = []
  turns.forEach((t, i) => {
    if (current && i > current.turn) return
    const beat = current && i === current.turn ? current.beat : "reply"
    if (beat === "typing") return
    log.push(
      <p key={`${i}p`} className="text-muted-foreground">
        <span aria-hidden="true">{"> "}</span>
        {t.prompt}
      </p>
    )
    if (beat === "thinking") {
      log.push(
        <p key={`${i}s`} className="text-muted-foreground">
          <span aria-hidden="true" className="motion-safe:animate-cursor">
            {"* "}
          </span>
          Thinking…
        </p>
      )
      return
    }
    if (t.tool) {
      log.push(
        <p key={`${i}t`}>
          <span aria-hidden="true">{"● "}</span>
          {t.tool.name}
          {t.tool.input !== undefined && (
            <span className="text-muted-foreground">({t.tool.input})</span>
          )}
        </p>
      )
      if (beat === "tool") {
        log.push(
          <p key={`${i}r`} className="pl-4 text-muted-foreground">
            Running…
          </p>
        )
        return
      }
      log.push(
        <p key={`${i}o`} className="pl-4 text-muted-foreground">
          <span aria-hidden="true">{"└ "}</span>
          {t.tool.output}
        </p>
      )
    }
    log.push(
      <p key={`${i}a`}>
        <span aria-hidden="true">{"● "}</span>
        {t.reply}
      </p>
    )
  })

  return (
    <div
      ref={root}
      data-slot="agent-session"
      className={cn(
        "relative flex h-96 flex-col rounded-control pt-6 text-left",
        className
      )}
    >
      <FrameEdges label={label} />
      {/* The newest line sits on the input line; older ones scroll up out
          of the window. */}
      <div
        aria-live="off"
        className="flex min-h-0 flex-1 flex-col justify-end gap-3 overflow-hidden px-4 wrap-anywhere"
      >
        {log}
      </div>
      <p className="mx-4 mt-3 mb-4 border-t pt-3">
        <span aria-hidden="true" className="text-muted-foreground">
          {"> "}
        </span>
        {typed}
        <span aria-hidden="true" className="motion-safe:animate-cursor">
          {"█"}
        </span>
      </p>
    </div>
  )
}

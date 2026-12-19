import * as React from "react"
import { SmilePlusIcon } from "lucide-react"

import { cn } from "../../lib/utils"

// The reactions under a message: one pill per emoji with its count. The
// person's own reaction is the inverted pill, as the active tab is; a tap
// toggles it. The pill is 32px tall and reaches 40px for a finger through an
// invisible margin, so the row keeps its height.
function Reactions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="reactions"
      role="group"
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-2 group-data-[align=end]/message:justify-end",
        className
      )}
      {...props}
    />
  )
}

function Reaction({
  className,
  emoji,
  count,
  pressed = false,
  ...props
}: Omit<React.ComponentProps<"button">, "children"> & {
  emoji: string
  count: number
  pressed?: boolean
}) {
  return (
    <button
      type="button"
      data-slot="reaction"
      aria-pressed={pressed}
      aria-label={`${emoji} ${count}`}
      className={cn(
        "relative inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-muted px-3 text-body tabular-nums transition-[color,background-color,scale] duration-state outline-none select-none after:absolute after:-inset-1 hover:bg-foreground/10 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:hover:bg-primary/90 motion-safe:active:scale-98",
        className
      )}
      {...props}
    >
      <span aria-hidden>{emoji}</span>
      <span aria-hidden>{count}</span>
    </button>
  )
}

// Opens the caller's emoji picker; the label names the verb.
function ReactionAdd({
  className,
  children,
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="reaction-add"
      aria-label="Add reaction"
      className={cn(
        "relative inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-[color,background-color] duration-state outline-none after:absolute after:-inset-1 hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-4",
        className
      )}
      {...props}
    >
      {children ?? <SmilePlusIcon />}
    </button>
  )
}

export { Reaction, ReactionAdd, Reactions }

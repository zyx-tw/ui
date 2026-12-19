import * as React from "react"

import { cn } from "../../lib/utils"

const LEVEL = {
  none: "bg-muted-foreground",
  low: "bg-data-low",
  mid: "bg-data-mid",
  high: "bg-data-high",
} as const

// An 8px dot whose color is a state: running, warning, failing. The hue is
// never the only label: the dot carries its label for a screen reader, and
// the row beside it says the state in words where it matters.
function StatusDot({
  className,
  level = "none",
  label,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & {
  level?: keyof typeof LEVEL
  label: string
}) {
  return (
    <span
      data-slot="status-dot"
      data-level={level}
      role="img"
      aria-label={label}
      className={cn(
        "inline-block size-2 shrink-0 rounded-full",
        LEVEL[level],
        className
      )}
      {...props}
    />
  )
}

export { StatusDot }

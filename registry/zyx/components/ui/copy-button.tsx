"use client"

import * as React from "react"
import { CheckIcon, CopyIcon } from "lucide-react"

import { Button } from "./button"

// Copies a value: a command, a token's name, a link. The icon turns into a
// check for 2 seconds and the label says "Copied". value may be a function
// that returns a promise: the clipboard write starts inside the click, as
// Safari requires, and waits for the text. A site in another language passes
// its own label and copiedLabel; icon replaces the copy icon (a key, a
// terminal) and the check still shows once copied.
function CopyButton({
  label = "Copy",
  copiedLabel = "Copied",
  icon,
  value,
  onError,
  variant = "ghost",
  size = "icon",
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof Button>,
  "onClick" | "value" | "onError"
> & {
  label?: string
  copiedLabel?: string
  icon?: React.ReactNode
  value: string | (() => string | Promise<string>)
  onError?: (error: unknown) => void
}) {
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])

  function copy() {
    const text = Promise.resolve(typeof value === "function" ? value() : value)
    const write =
      typeof ClipboardItem === "undefined"
        ? text.then((t) => navigator.clipboard.writeText(t))
        : navigator.clipboard.write([
            new ClipboardItem({
              "text/plain": text.then(
                (t) => new Blob([t], { type: "text/plain" })
              ),
            }),
          ])
    write.then(
      () => {
        setCopied(true)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setCopied(false), 2000)
      },
      (error: unknown) => onError?.(error)
    )
  }

  const shown = copied ? copiedLabel : label
  return (
    <Button
      data-slot="copy-button"
      data-copied={copied || undefined}
      variant={variant}
      size={size}
      aria-label={size === "icon" ? shown : undefined}
      onClick={copy}
      {...props}
    >
      {copied ? <CheckIcon /> : (icon ?? <CopyIcon />)}
      {size !== "icon" &&
        (children ? (copied ? copiedLabel : children) : shown)}
      <span className="sr-only" aria-live="polite">
        {copied ? copiedLabel : ""}
      </span>
    </Button>
  )
}

export { CopyButton }

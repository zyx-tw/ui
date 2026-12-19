"use client"

import * as React from "react"
import { ArrowUpIcon } from "lucide-react"

import { cn } from "../../lib/utils"
import { Button } from "./button"
import { fieldFrameClassName } from "./field-trigger"
import { FrameEdges } from "./frame"

// The line a person writes a chat message in: one framed row with the field
// and a send button. The field grows with its text up to 12 lines, then
// scrolls inside itself. Enter sends, Shift+Enter breaks the line, and Enter
// while an input method composes (isComposing, or keyCode 229 in Safari)
// never sends.
function Composer({
  className,
  children,
  ...props
}: React.ComponentProps<"form">) {
  return (
    <form
      data-slot="composer"
      className={cn(
        "group/field relative flex w-full min-w-0 items-end gap-1 rounded-control p-1",
        className
      )}
      {...props}
    >
      {children}
      <FrameEdges className={fieldFrameClassName} />
    </form>
  )
}

function ComposerInput({
  className,
  onKeyDown,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="composer-input"
      rows={1}
      className={cn(
        "field-sizing-content max-h-80 min-h-10 min-w-0 flex-1 resize-none overflow-y-auto overscroll-contain bg-transparent px-2 py-2 text-body outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || event.key !== "Enter" || event.shiftKey)
          return
        if (event.nativeEvent.isComposing || event.keyCode === 229) return
        // A touch keyboard's return key breaks the line, as in a phone's
        // messages app; the send button sends.
        if (!matchMedia("(hover: hover)").matches) return
        event.preventDefault()
        event.currentTarget.form?.requestSubmit()
      }}
      {...props}
    />
  )
}

// Pressing send keeps the field focused, so a phone keeps its keyboard up
// between messages.
function ComposerSend({
  className,
  children,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      data-slot="composer-send"
      type="submit"
      size="icon"
      className={cn("rounded-inner", className)}
      onMouseDown={(event) => event.preventDefault()}
      onPointerDown={(event) => {
        const field = event.currentTarget.form?.querySelector("textarea")
        if (field && document.activeElement === field) event.preventDefault()
      }}
      {...props}
    >
      {children ?? <ArrowUpIcon />}
    </Button>
  )
}

export { Composer, ComposerInput, ComposerSend }

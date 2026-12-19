"use client"

import * as React from "react"

import { cn } from "../../lib/utils"
import { Input } from "./input"

// A one-time code typed or pasted from elsewhere: large, upper case, no
// autocorrect, and offered by the phone's keyboard when it arrives by text.
// A paste keeps only the code: pass match to pick it out of a whole line
// ("Your code is ABCD-1234, valid 10 minutes" gives ABCD-1234).
function CodeInput({
  className,
  match,
  onPaste,
  onChange,
  onValueChange,
  ...props
}: Omit<React.ComponentProps<typeof Input>, "type"> & {
  match?: RegExp
  onValueChange?: (value: string) => void
}) {
  return (
    <Input
      data-slot="code-input"
      inputMode="text"
      autoCapitalize="characters"
      autoCorrect="off"
      autoComplete="one-time-code"
      spellCheck={false}
      className={cn(
        "[&_input]:h-12 [&_input]:text-center [&_input]:text-title [&_input]:tracking-widest [&_input]:uppercase",
        className
      )}
      onPaste={(event) => {
        onPaste?.(event)
        if (event.defaultPrevented || !match) return
        const text = event.clipboardData.getData("text").toUpperCase()
        const found = text.match(new RegExp(match.source, "g"))
        if (!found) return
        event.preventDefault()
        onValueChange?.(found.at(-1) ?? "")
      }}
      {...props}
      onChange={(event) => {
        onChange?.(event)
        onValueChange?.(event.currentTarget.value.toUpperCase())
      }}
    />
  )
}

export { CodeInput }

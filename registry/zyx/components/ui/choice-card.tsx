import * as React from "react"
import { CheckIcon } from "lucide-react"

import { cn } from "../../lib/utils"

// A question with options that takes the composer's place until it is
// answered: what an agent asks, or a permission it needs. The card is a
// window (opaque, framed, the window shadow), since it stands over the
// transcript. With one pick and no other fields, a tap on an option answers;
// with several picks, the card ends in a send button.
function ChoiceCard({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="choice-card"
      className={cn(
        "flex w-full min-w-0 flex-col gap-3 overflow-y-auto overscroll-contain rounded-control border border-border bg-background p-4 shadow-window",
        className
      )}
      {...props}
    />
  )
}

// The question, in the body size: the options are the point.
function ChoiceCardTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      data-slot="choice-card-title"
      className={cn("text-body font-medium", className)}
      {...props}
    />
  )
}

// What the request is about, verbatim (a command, a path): muted, scrolls
// sideways rather than wrapping a long line.
function ChoiceCardDetail({
  className,
  ...props
}: React.ComponentProps<"pre">) {
  return (
    <pre
      data-slot="choice-card-detail"
      className={cn(
        "max-h-40 overflow-auto rounded-inner bg-muted px-3 py-2 font-mono text-caption break-words whitespace-pre-wrap text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function ChoiceList({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="choice-list"
      role="group"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  )
}

// One option: its label, an optional second line, and a mark at the end
// (a circle for one pick, a square for several) that fills when picked.
function ChoiceOption({
  className,
  label,
  description,
  multiple = false,
  pressed,
  ...props
}: Omit<React.ComponentProps<"button">, "children"> & {
  label: React.ReactNode
  description?: React.ReactNode
  multiple?: boolean
  pressed?: boolean
}) {
  return (
    <button
      type="button"
      data-slot="choice-option"
      aria-pressed={pressed}
      className={cn(
        "group/option flex min-h-10 w-full items-center gap-3 rounded-inner bg-muted px-3 py-2 text-left text-body transition-[background-color,scale] duration-state outline-none select-none hover:bg-foreground/10 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 motion-safe:active:scale-98",
        className
      )}
      {...props}
    >
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="wrap-break-word">{label}</span>
        {description && (
          <span className="text-caption wrap-break-word text-muted-foreground">
            {description}
          </span>
        )}
      </span>
      {pressed !== undefined && (
        <span
          aria-hidden
          className={cn(
            "flex size-5 shrink-0 items-center justify-center border border-muted-foreground text-primary-foreground group-aria-pressed/option:border-primary group-aria-pressed/option:bg-primary [&_svg]:size-3.5 [&_svg]:opacity-0 group-aria-pressed/option:[&_svg]:opacity-100",
            multiple ? "rounded-inner" : "rounded-full"
          )}
        >
          <CheckIcon />
        </span>
      )}
    </button>
  )
}

function ChoiceCardActions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="choice-card-actions"
      className={cn("flex justify-end gap-2", className)}
      {...props}
    />
  )
}

export {
  ChoiceCard,
  ChoiceCardActions,
  ChoiceCardDetail,
  ChoiceCardTitle,
  ChoiceList,
  ChoiceOption,
}

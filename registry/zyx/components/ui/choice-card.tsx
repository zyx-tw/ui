import * as React from "react"
import { CheckIcon } from "lucide-react"

import { cn } from "../../lib/utils"
import { FrameEdges } from "./frame"

// An id for the question, so its list of options is named by its title, or
// by its detail when it has no title.
const QuestionId = React.createContext<string | undefined>(undefined)

// A question with options that takes the composer's place until it is
// answered: what an agent asks, or a permission it needs. The card is a
// window (opaque, framed, the window shadow), since it stands over the
// transcript. With one pick and no other fields, a tap on an option answers;
// with several picks, the card ends in a send button.
// The outline is FrameEdges, as on every window; the content scrolls inside
// it, so the frame stays put.
function ChoiceCard({
  className,
  children,
  ...props
}: React.ComponentProps<"section">) {
  const titleId = React.useId()
  return (
    <QuestionId.Provider value={titleId}>
      <section
        data-slot="choice-card"
        className={cn(
          "relative flex w-full min-w-0 flex-col rounded-control bg-background shadow-window",
          className
        )}
        {...props}
      >
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-4">
          {children}
        </div>
        <FrameEdges />
      </section>
    </QuestionId.Provider>
  )
}

// The question, in the body size: the options are the point.
function ChoiceCardTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      id={`${React.useContext(QuestionId)}-title`}
      data-slot="choice-card-title"
      className={cn("text-body font-medium", className)}
      {...props}
    />
  )
}

// What the request is about, verbatim (a command, a path): muted and
// wrapped, shown whole, since a person allows only what they can read.
function ChoiceCardDetail({
  className,
  ...props
}: React.ComponentProps<"pre">) {
  return (
    <pre
      id={`${React.useContext(QuestionId)}-detail`}
      data-slot="choice-card-detail"
      className={cn(
        "overflow-x-auto rounded-inner bg-muted px-3 py-2 font-mono text-caption break-words whitespace-pre-wrap text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

// Named by the card's title. One pick with marks is a radio group; several
// picks, or options that answer on a tap, a group.
function ChoiceList({
  className,
  single = false,
  ...props
}: React.ComponentProps<"div"> & { single?: boolean }) {
  const id = React.useContext(QuestionId)
  return (
    <div
      data-slot="choice-list"
      role={single ? "radiogroup" : "group"}
      aria-labelledby={`${id}-title ${id}-detail`}
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  )
}

// One of several questions in a card: its own title names its own list.
function ChoiceQuestion({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <QuestionId.Provider value={React.useId()}>
      <div
        data-slot="choice-question"
        className={cn("flex flex-col gap-3", className)}
        {...props}
      />
    </QuestionId.Provider>
  )
}

// One option: its label, an optional second line, and a mark at the end
// (a circle for one pick, a square for several) that fills when picked.
// With a mark it is a radio or a checkbox to assistive technology; without
// one it is a button that answers.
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
      role={pressed === undefined ? undefined : multiple ? "checkbox" : "radio"}
      aria-checked={pressed}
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
            "flex size-5 shrink-0 items-center justify-center border border-muted-foreground text-primary-foreground group-aria-checked/option:border-primary group-aria-checked/option:bg-primary [&_svg]:size-3.5 [&_svg]:opacity-0 group-aria-checked/option:[&_svg]:opacity-100",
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
  ChoiceQuestion,
}

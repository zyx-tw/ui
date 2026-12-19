import * as React from "react"
import { XIcon } from "lucide-react"

import { cn } from "../../lib/utils"

// The message a reply answers: who wrote it and its first two lines, behind
// a 2px rule in the secondary text color. It sits at the top of a bubble, or
// in the composer's tray while the reply is written, with a button that
// drops it. A tap on the quote itself is the caller's: scroll to the message.
function ReplyQuote({
  className,
  author,
  children,
  onDismiss,
  ...props
}: React.ComponentProps<"blockquote"> & {
  author: React.ReactNode
  onDismiss?: () => void
}) {
  return (
    <blockquote
      data-slot="reply-quote"
      className={cn(
        "flex w-full max-w-measure min-w-0 items-start gap-2 border-l-2 border-muted-foreground pl-3 text-body",
        className
      )}
      {...props}
    >
      <span className="flex min-w-0 flex-1 flex-col">
        <cite className="truncate font-medium not-italic">{author}</cite>
        <span className="line-clamp-2 wrap-break-word text-muted-foreground">
          {children}
        </span>
      </span>
      {onDismiss && (
        <button
          type="button"
          data-slot="reply-quote-dismiss"
          aria-label="Cancel reply"
          onClick={onDismiss}
          className="-my-2 -mr-2 inline-flex size-10 shrink-0 items-center justify-center rounded-inner text-muted-foreground transition-[color,background-color] duration-state outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-4"
        >
          <XIcon />
        </button>
      )}
    </blockquote>
  )
}

export { ReplyQuote }

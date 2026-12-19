import * as React from "react"

import { cn } from "../../lib/utils"

// One line above the content that asks once (turn on notifications, update
// the app) with its actions at the end. A muted band, not a card: it goes
// away when answered. Its buttons sit 4px inside, with the inner radius, as
// the composer's send button does.
function Banner({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="banner"
      className={cn(
        "flex w-full min-w-0 flex-wrap items-center gap-x-3 gap-y-1 rounded-control bg-muted p-1 pl-4 text-body",
        className
      )}
      {...props}
    />
  )
}

function BannerText({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="banner-text"
      className={cn("min-w-60 flex-1 py-1.5 wrap-break-word", className)}
      {...props}
    />
  )
}

function BannerActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="banner-actions"
      className={cn(
        "ml-auto flex shrink-0 gap-1 [&_[data-slot=button]]:rounded-inner",
        className
      )}
      {...props}
    />
  )
}

export { Banner, BannerActions, BannerText }

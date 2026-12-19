import * as React from "react"

import { cn } from "../../lib/utils"

type AttachmentState = "idle" | "uploading" | "error" | "done"

// A file chip with the inner radius, so it nests 4px inside a control-radius
// frame (the composer). Its 52px media tile, as tall as the two text lines,
// sits 4px in on every side with the tile radius (inner less 4px), so the
// corners stay concentric. The outline is drawn inside the chip's edge, so
// the 4px counts from the edge. Idle (picked, not sent) has a dashed outline;
// uploading shimmers the name.
function Attachment({
  className,
  state = "done",
  ...props
}: React.ComponentProps<"div"> & { state?: AttachmentState }) {
  return (
    <div
      data-slot="attachment"
      data-state={state}
      className={cn(
        "group/attachment flex w-fit max-w-full min-w-48 items-center gap-3 overflow-hidden rounded-inner p-1 pr-4 text-body outline -outline-offset-1 outline-border data-[state=error]:outline-destructive data-[state=idle]:outline-dashed",
        className
      )}
      {...props}
    />
  )
}

function AttachmentMedia({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="attachment-media"
      className={cn(
        "flex size-13 shrink-0 items-center justify-center overflow-hidden rounded-tile bg-muted group-data-[state=error]/attachment:text-destructive [&_svg]:size-4 [&>img]:size-full [&>img]:object-cover",
        className
      )}
      {...props}
    />
  )
}

function AttachmentContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="attachment-content"
      className={cn("flex min-w-0 flex-1 flex-col", className)}
      {...props}
    />
  )
}

function AttachmentTitle({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="attachment-title"
      className={cn(
        "truncate font-medium group-data-[state=uploading]/attachment:shimmer",
        className
      )}
      {...props}
    />
  )
}

function AttachmentDescription({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="attachment-description"
      className={cn(
        "truncate text-muted-foreground group-data-[state=error]/attachment:text-destructive",
        className
      )}
      {...props}
    />
  )
}

export {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
}

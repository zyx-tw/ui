"use client"

import {
  BottomCorners,
  LegalLinks,
  TopCorners,
  useColumnUnderCorners,
} from "./corners"

import { column, enterRow, page } from "../lib/layout"
import { cn } from "../lib/utils"

/**
 * The page of a small task (a personal tool, a demo): the four corners, the
 * page motion and one centered column that holds the title and the task.
 * The root layout mounts the page motion once, as the task item's app/layout.tsx does. `actions` are short text links at the
 * top right, `wide` gives an editor or a comparison more room.
 */
export function TaskShell({
  title,
  description,
  actions,
  wide = false,
  children,
}: {
  title: string
  description?: string
  actions?: React.ReactNode
  wide?: boolean
  children: React.ReactNode
}) {
  // The page grows with its content. On a wide screen the column clears the
  // corners, so all four stay fixed and clear; where it runs under them, the
  // top corners sit on a solid band and the bottom ones close the page.
  const under = useColumnUnderCorners()
  return (
    <div className="flex min-h-dvh flex-col">
      <TopCorners scrolls={under} nav={actions} />
      <main
        id="task"
        className={cn(
          column,
          page,
          wide && "max-w-none lg:max-w-6xl 2xl:max-w-6xl"
        )}
      >
        <h1
          className={cn(
            "text-headline font-medium tracking-tight",
            enterRow(1)
          )}
        >
          {title}
        </h1>
        {description && (
          <p className={cn("mt-3 text-muted-foreground", enterRow(2))}>
            {description}
          </p>
        )}
        <div className={cn("mt-20", enterRow(3))}>{children}</div>
      </main>
      <BottomCorners scrolls={under} links={<LegalLinks />} />
    </div>
  )
}

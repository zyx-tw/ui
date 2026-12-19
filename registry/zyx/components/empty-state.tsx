import * as React from "react"

import { Button } from "./ui/button"
import { TableCell, TableRow } from "./ui/table"

type EmptyText =
  | {
      /** What the list holds, plural: "receipts", "projects". The English
       * sentence is built from it, so every app says it the same way. */
      noun: string
      text?: undefined
    }
  | {
      /** The whole sentence, for a site in another language: "尚無紀錄".
       * It replaces the built sentence with or without a query. */
      text: string
      noun?: undefined
    }

type EmptyStateProps = EmptyText & {
  /** The search that found nothing. Without it the list is simply empty. */
  query?: string
  /** Shown with a query: a button that clears it. */
  onClearQuery?: () => void
  /** The clear button's label; "Clear search" by default. */
  clearLabel?: string
  /** Shown without a query: the action that adds the first one. */
  action?: React.ReactNode
}

function emptyText({ noun, text }: EmptyText, query?: string) {
  if (text !== undefined) return text
  return query ? `No ${noun} match “${query}”` : `No ${noun} yet`
}

// What a list shows when it has no rows: "No receipts yet" when there is
// nothing yet, "No receipts match “…”" when a search came up empty.
function EmptyState({
  query,
  onClearQuery,
  clearLabel = "Clear search",
  action,
  ...sentence
}: EmptyStateProps) {
  const next = query
    ? onClearQuery && (
        <Button key="clear" variant="outline" onClick={onClearQuery}>
          {clearLabel}
        </Button>
      )
    : action

  return (
    <div
      data-slot="empty-state"
      className="flex flex-col items-center gap-5 py-10 text-center"
    >
      <p className="text-muted-foreground">{emptyText(sentence, query)}</p>
      {next}
    </div>
  )
}

type TableEmptyProps = EmptyText & {
  query?: string
  /** The table's column count. */
  colSpan: number
}

// The same sentence as one row spanning a table, under its header.
function TableEmpty({ query, colSpan, ...sentence }: TableEmptyProps) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell
        colSpan={colSpan}
        className="py-10 text-center text-muted-foreground"
      >
        {emptyText(sentence, query)}
      </TableCell>
    </TableRow>
  )
}

export { EmptyState, TableEmpty }

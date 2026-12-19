import * as React from "react"

import { Button } from "./ui/button"

type ErrorStateProps = {
  /** What failed to load, plural: "machines", "receipts". The sentence is
   * built from it, so every app says it the same way. */
  noun: string
  /** The browser is offline: says so instead of blaming the server. */
  offline?: boolean
  /** Shown as Retry: loads again. */
  onRetry?: () => void
}

function errorText(noun: string, offline?: boolean) {
  return offline ? "You are offline" : `Couldn’t load ${noun}`
}

// What a list or a panel shows when loading it failed: the outcome in a few
// words and one way out. The raw error goes to the log, not the page. A
// whole page that failed is status-page; a failed action is a toast.
function ErrorState({ noun, offline, onRetry }: ErrorStateProps) {
  return (
    <div
      data-slot="error-state"
      role="alert"
      className="flex flex-col items-center gap-5 py-10 text-center"
    >
      <p className="text-destructive">{errorText(noun, offline)}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  )
}

export { ErrorState }

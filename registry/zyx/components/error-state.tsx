import * as React from "react"

import { Button } from "./ui/button"

type ErrorText =
  | {
      /** What failed to load, plural: "machines", "receipts". The English
       * sentence is built from it, so every app says it the same way. */
      noun: string
      text?: undefined
    }
  | {
      /** The whole sentence, for a site in another language: "無法載入應用".
       * It replaces the built sentence; pass offlineText for offline. */
      text: string
      noun?: undefined
    }

type ErrorStateProps = ErrorText & {
  /** The browser is offline: says so instead of blaming the server. */
  offline?: boolean
  /** The offline sentence; "You are offline" by default. */
  offlineText?: string
  /** Shown as Retry: loads again. */
  onRetry?: () => void
  /** The retry button's label; "Retry" by default. */
  retryLabel?: string
}

function errorText(
  { noun, text }: ErrorText,
  offline?: boolean,
  offlineText = "You are offline"
) {
  if (offline) return offlineText
  return text ?? `Couldn’t load ${noun}`
}

// What a list or a panel shows when loading it failed: the outcome in a few
// words and one way out. The raw error goes to the log, not the page. A
// whole page that failed is status-page; a failed action is a toast.
function ErrorState({
  offline,
  offlineText,
  onRetry,
  retryLabel = "Retry",
  ...sentence
}: ErrorStateProps) {
  return (
    <div
      data-slot="error-state"
      role="alert"
      className="flex flex-col items-center gap-5 py-10 text-center"
    >
      <p className="text-destructive">
        {errorText(sentence, offline, offlineText)}
      </p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  )
}

export { ErrorState }

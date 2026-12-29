"use client";

import { messages } from "@/shared/i18n";
import { Button } from "@/shared/components/ui/button";

/** Failure of one part of the page, without hiding the rest. */
export function InlineError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div role="alert" className="flex flex-col items-start gap-4">
      <div>
        <p className="text-base font-medium">{messages.errors.loadFailed}</p>
        <p className="mt-1 max-w-[65ch] text-muted-foreground">{message}</p>
      </div>
      <Button variant="outline" onClick={onRetry}>
        {messages.feedback.retry}
      </Button>
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  const { errorTitle, errorDescription, retry } = messages.feedback;
  return (
    <div role="alert" className="flex flex-col items-start gap-4">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{errorTitle}</h1>
        <p className="mt-2 max-w-[65ch] text-muted-foreground">
          {errorDescription}
        </p>
      </div>
      <Button onClick={onRetry}>{retry}</Button>
    </div>
  );
}

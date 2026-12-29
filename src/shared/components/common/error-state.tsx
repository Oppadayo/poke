"use client";

import { messages } from "@/shared/i18n";
import { Button } from "@/shared/components/ui/button";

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

"use client";

import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";
import { useIntegrationStatus, useSync } from "../hooks/use-integration";

const text = messages.integrations.sync;

/** Shown only while connected, when syncing can work. */
export function SyncButton() {
  const { data } = useIntegrationStatus();
  const sync = useSync();
  if (data?.integration?.status !== "connected") return null;

  return (
    <Button
      variant="outline"
      aria-disabled={sync.isPending}
      onClick={() => {
        if (!sync.isPending) sync.mutate();
      }}
    >
      {sync.isPending ? text.syncing : text.action}
    </Button>
  );
}

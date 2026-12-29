"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";

export function RefreshButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { refresh, refreshing } = messages.overview.system;

  return (
    <Button
      variant="outline"
      aria-disabled={isPending}
      onClick={() => {
        if (!isPending) startTransition(() => router.refresh());
      }}
    >
      {isPending ? refreshing : refresh}
    </Button>
  );
}

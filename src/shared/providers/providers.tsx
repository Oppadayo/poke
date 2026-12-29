"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { Toaster } from "sonner";
import { isTransientError } from "@/shared/api/api-client";
import { messages } from "@/shared/i18n";
import { usePreferences } from "@/shared/preferences/preferences-store";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: (failures, error) => failures < 1 && isTransientError(error),
          },
        },
      }),
  );
  const theme = usePreferences((state) => state.theme);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster
        theme={theme}
        containerAriaLabel={messages.shell.notifications}
        style={
          {
            "--normal-bg": "var(--popover)",
            "--normal-text": "var(--popover-foreground)",
            "--normal-border": "var(--border)",
            "--border-radius": "var(--radius)",
          } as React.CSSProperties
        }
      />
    </QueryClientProvider>
  );
}

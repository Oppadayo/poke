"use client";

import { useEffect } from "react";
import { ErrorState } from "@/shared/components/common/error-state";

export default function PortalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => console.error(error), [error]);
  return <ErrorState onRetry={retry} />;
}

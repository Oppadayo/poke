"use client";

import { useRouter } from "next/navigation";
import { Fragment } from "react";

/**
 * Next.js keeps visited pages mounted, so a form would reopen with old values.
 * This starts it fresh on each visit; browser back and forward keep the draft.
 */
export function ResetOnNavigation({ children }: { children: React.ReactNode }) {
  return <Fragment key={useRouter().bfcacheId}>{children}</Fragment>;
}

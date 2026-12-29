import Link from "next/link";
import { messages } from "@/shared/i18n";

export function Brand() {
  return (
    <Link
      href="/overview"
      className="flex h-14 shrink-0 items-center gap-3 px-4 font-semibold"
    >
      <svg viewBox="0 0 24 24" aria-hidden className="size-6 shrink-0">
        <path d="M3 2h5v20H3z" className="fill-foreground" />
        <path d="M10 2h11v11H10z" className="fill-primary" />
      </svg>
      <span className="text-base sidebar-collapsed:sr-only">
        {messages.app.name}
      </span>
    </Link>
  );
}

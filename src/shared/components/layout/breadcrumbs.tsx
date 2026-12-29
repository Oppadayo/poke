"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { messages } from "@/shared/i18n";
import { findActiveModule } from "@/shared/navigation/modules";

export function Breadcrumbs() {
  const active = findActiveModule(usePathname());
  const isOverview = active?.id === "overview";

  return (
    <nav aria-label={messages.shell.breadcrumb} className="min-w-0 flex-1">
      <ol className="flex items-center gap-2 text-muted-foreground">
        <li>
          <Link
            href="/overview"
            aria-current={isOverview ? "page" : undefined}
            className="py-1 hover:text-foreground aria-[current=page]:text-foreground"
          >
            {messages.modules.overview.name}
          </Link>
        </li>
        {active && !isOverview && (
          <li className="flex min-w-0 items-center gap-2">
            <span aria-hidden>/</span>
            <span aria-current="page" className="truncate text-foreground">
              {messages.modules[active.id].name}
            </span>
          </li>
        )}
      </ol>
    </nav>
  );
}

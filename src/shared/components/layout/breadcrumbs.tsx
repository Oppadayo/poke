"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { messages } from "@/shared/i18n";
import { getBreadcrumbs } from "@/shared/navigation/breadcrumbs";

export function Breadcrumbs() {
  const items = getBreadcrumbs(usePathname());

  return (
    <nav aria-label={messages.shell.breadcrumb}>
      <ol className="flex items-center gap-2 text-muted-foreground">
        {items.map(({ href, label }, index) => {
          const isLast = index === items.length - 1;
          return (
            <li
              key={href}
              className={
                isLast
                  ? "flex min-w-0 items-center gap-2"
                  : "hidden shrink-0 items-center gap-2 nth-last-2:flex sm:flex"
              }
            >
              {index > 0 && (
                <span aria-hidden className="hidden sm:inline">
                  /
                </span>
              )}
              {isLast ? (
                <span aria-current="page" className="truncate text-foreground">
                  {label}
                </span>
              ) : (
                <>
                  <Link href={href} className="py-1 hover:text-foreground">
                    {label}
                  </Link>
                  <span aria-hidden className="sm:hidden">
                    /
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

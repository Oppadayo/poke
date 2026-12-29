"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { messages } from "@/shared/i18n";
import {
  findActiveModule,
  productModules,
  settingsModule,
  type ModuleId,
  type PortalModule,
} from "@/shared/navigation/modules";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";

interface NavigationProps {
  iconOnly?: boolean;
  onNavigate?: () => void;
}

/** The pathname is unknown while prerendering dynamic routes, hence Suspense. */
export function Navigation(props: NavigationProps) {
  return (
    <Suspense fallback={<NavigationList {...props} />}>
      <ActiveNavigation {...props} />
    </Suspense>
  );
}

function ActiveNavigation(props: NavigationProps) {
  return (
    <NavigationList {...props} activeId={findActiveModule(usePathname())?.id} />
  );
}

function NavigationList({
  iconOnly = false,
  onNavigate,
  activeId,
}: NavigationProps & { activeId?: ModuleId }) {
  const renderItem = ({ id, href, icon: Icon, available }: PortalModule) => (
    <li key={id}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Link
            href={href}
            onClick={onNavigate}
            aria-current={id === activeId ? "page" : undefined}
            className="group flex h-10 items-center gap-3 rounded-md px-3 text-muted-foreground hover:bg-accent hover:text-foreground aria-[current=page]:bg-accent aria-[current=page]:font-medium aria-[current=page]:text-foreground md:h-9"
          >
            <Icon
              aria-hidden
              className="size-4 shrink-0 group-aria-[current=page]:text-primary"
            />
            <span className="truncate sidebar-collapsed:sr-only">
              {messages.modules[id].name}
            </span>
            {!available && (
              <span className="ml-auto text-xs whitespace-nowrap sidebar-collapsed:sr-only">
                {messages.shell.planned}
              </span>
            )}
          </Link>
        </TooltipTrigger>
        {iconOnly && (
          <TooltipContent side="right" sideOffset={8}>
            {messages.modules[id].name}
          </TooltipContent>
        )}
      </Tooltip>
    </li>
  );

  return (
    <nav
      aria-label={messages.shell.mainNavigation}
      className="flex flex-1 flex-col justify-between gap-4 overflow-x-hidden overflow-y-auto p-2"
    >
      <ul className="space-y-1">{productModules.map(renderItem)}</ul>
      <ul>{renderItem(settingsModule)}</ul>
    </nav>
  );
}

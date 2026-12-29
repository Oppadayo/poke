"use client";

import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { messages } from "@/shared/i18n";
import { usePreferences } from "@/shared/preferences/preferences-store";
import { Brand } from "./brand";
import { Navigation } from "./navigation";

export function Sidebar() {
  const collapsed = usePreferences((state) => state.sidebarCollapsed);
  const toggle = usePreferences((state) => state.toggleSidebar);
  const Icon = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <aside
      id="app-sidebar"
      data-app-sidebar
      className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col overflow-hidden border-r transition-[width] duration-160 ease-out md:flex sidebar-collapsed:w-14"
    >
      <Brand />
      <Navigation iconOnly={collapsed} />
      <div className="border-t p-2">
        <button
          type="button"
          onClick={toggle}
          aria-expanded={!collapsed}
          aria-controls="app-sidebar"
          className="flex h-9 w-full items-center gap-3 rounded-md px-3 text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <Icon aria-hidden className="size-4 shrink-0" />
          <span className="whitespace-nowrap sidebar-collapsed:sr-only">
            {collapsed
              ? messages.shell.expandMenu
              : messages.shell.collapseMenu}
          </span>
        </button>
      </div>
    </aside>
  );
}

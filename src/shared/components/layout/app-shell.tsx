import { Suspense } from "react";
import { messages } from "@/shared/i18n";
import { TooltipProvider } from "@/shared/components/ui/tooltip";
import { Breadcrumbs } from "./breadcrumbs";
import { MobileMenu } from "./mobile-menu";
import { Sidebar } from "./sidebar";
import { ThemeToggle } from "./theme-toggle";

export function AppShell({
  headerActions,
  children,
}: {
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <TooltipProvider>
      <a
        href="#content"
        className="fixed top-2 left-2 z-50 -translate-y-16 rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground focus:translate-y-0"
      >
        {messages.shell.skipToContent}
      </a>
      <div className="flex min-h-dvh">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background px-2 md:px-8">
            <MobileMenu />
            <div className="min-w-0 flex-1">
              <Suspense>
                <Breadcrumbs />
              </Suspense>
            </div>
            {headerActions}
            <ThemeToggle />
          </header>
          <main
            id="content"
            tabIndex={-1}
            className="w-full max-w-[74rem] flex-1 px-4 py-10 outline-none md:px-8"
          >
            {children}
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}

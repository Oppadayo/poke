import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { checkSystemHealth } from "@/core/health/check-system-health";
import { EmptyState } from "@/shared/components/common/empty-state";
import { PageHeader } from "@/shared/components/common/page-header";
import { Section } from "@/shared/components/common/section";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";
import { ModuleList } from "../components/module-list";
import { RefreshButton } from "../components/refresh-button";
import {
  SystemStatus,
  SystemStatusSkeleton,
} from "../components/system-status";

async function LiveSystemStatus() {
  await connection();
  return <SystemStatus health={await checkSystemHealth()} />;
}

export function OverviewView() {
  const { projects, system, modules } = messages.overview;
  return (
    <>
      <PageHeader title={messages.modules.overview.name} />
      <Section id="projects" title={projects.title}>
        <EmptyState
          title={projects.emptyTitle}
          description={projects.emptyDescription}
          action={
            <Button asChild>
              <Link href="/settings">{projects.openSettings}</Link>
            </Button>
          }
        />
      </Section>
      <Section id="system" title={system.title} action={<RefreshButton />}>
        <Suspense fallback={<SystemStatusSkeleton />}>
          <LiveSystemStatus />
        </Suspense>
      </Section>
      <Section id="modules" title={modules.title}>
        <ModuleList />
      </Section>
    </>
  );
}

import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { checkSystemHealth } from "@/core/health/check-system-health";
import { getCatalog } from "@/modules/catalog/infrastructure/catalog";
import { getEnvironments } from "@/modules/environments/infrastructure/environments";
import { getIntegrations } from "@/modules/integrations/infrastructure/integrations";
import { getRepositories } from "@/modules/repositories/infrastructure/repositories";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";
import { PageHeader } from "@/shared/components/common/page-header";
import { Section } from "@/shared/components/common/section";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";
import { EnvironmentSummary } from "../components/environment-summary";
import {
  ProjectSummary,
  ProjectSummarySkeleton,
} from "../components/project-summary";
import { RefreshButton } from "../components/refresh-button";
import { RepositorySummary } from "../components/repository-summary";
import {
  SystemStatus,
  SystemStatusSkeleton,
} from "../components/system-status";

async function LiveSystemStatus() {
  await connection();
  return <SystemStatus health={await checkSystemHealth()} />;
}

async function LiveProjectSummary() {
  await connection();
  return <ProjectSummary summary={await getCatalog().projects.summarize()} />;
}

async function LiveEnvironmentSummary() {
  await connection();
  return <EnvironmentSummary summary={await getEnvironments().summarize()} />;
}

async function LiveRepositorySummary() {
  await connection();
  const [summary, { integration }] = await Promise.all([
    getRepositories().summarize(),
    getIntegrations().getStatus("github"),
  ]);
  return <RepositorySummary summary={summary} status={integration?.status} />;
}

export function OverviewView() {
  const { projects, system } = messages.overview;
  const environments = messages.environments;
  const repositories = messages.repositories.summary;
  return (
    <>
      <PageHeader title={messages.modules.overview.name} />
      <Section
        id="projects"
        title={projects.title}
        action={
          <Button asChild variant="outline">
            <Link href="/catalog">{projects.openCatalog}</Link>
          </Button>
        }
      >
        <Suspense fallback={<ProjectSummarySkeleton />}>
          <LiveProjectSummary />
        </Suspense>
      </Section>
      <Section
        id="environments"
        title={environments.title}
        action={
          <Button asChild variant="outline">
            <Link href="/environments">{environments.summary.open}</Link>
          </Button>
        }
      >
        <Suspense fallback={<ListSkeleton />}>
          <LiveEnvironmentSummary />
        </Suspense>
      </Section>
      <Section
        id="repositories"
        title={repositories.title}
        action={
          <Button asChild variant="outline">
            <Link href="/repositories">{repositories.open}</Link>
          </Button>
        }
      >
        <Suspense fallback={<ListSkeleton />}>
          <LiveRepositorySummary />
        </Suspense>
      </Section>
      <Section id="system" title={system.title} action={<RefreshButton />}>
        <Suspense fallback={<SystemStatusSkeleton />}>
          <LiveSystemStatus />
        </Suspense>
      </Section>
    </>
  );
}

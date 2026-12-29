import Link from "next/link";
import type { getCatalog } from "@/modules/catalog/infrastructure/catalog";
import { ProjectStatusIndicator } from "@/modules/catalog/presentation/components/indicators";
import { EmptyState } from "@/shared/components/common/empty-state";
import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { messages } from "@/shared/i18n";

export type CatalogSummary = Awaited<
  ReturnType<ReturnType<typeof getCatalog>["projects"]["summarize"]>
>;

const text = messages.overview.projects;

export function ProjectSummary({ summary }: { summary: CatalogSummary }) {
  if (summary.projectCount === 0) {
    return (
      <EmptyState
        title={text.emptyTitle}
        description={text.emptyDescription}
        action={
          <Button asChild>
            <Link href="/catalog/new">{messages.catalog.createProject}</Link>
          </Button>
        }
      />
    );
  }

  const { statuses, componentCount } = messages.catalog;
  const indicators = [
    [text.total, summary.projectCount],
    [statuses.active, summary.byStatus.active],
    [statuses.paused, summary.byStatus.paused],
    [statuses.archived, summary.byStatus.archived],
    [text.components, summary.componentCount],
  ] as const;

  return (
    <div className="space-y-8">
      <dl className="flex flex-wrap gap-x-10 gap-y-4">
        {indicators.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <div>
        <h3 className="mb-2 text-xs text-muted-foreground">{text.recent}</h3>
        <ul>
          {summary.recent.map((project) => (
            <li
              key={project.id}
              className="flex items-center justify-between gap-4 border-t py-3"
            >
              <Link
                href={`/catalog/${project.slug}`}
                className="min-w-0 truncate font-medium underline decoration-input underline-offset-4 hover:decoration-foreground"
              >
                {project.name}
              </Link>
              <span className="flex shrink-0 items-center gap-6">
                <span className="hidden text-muted-foreground sm:inline">
                  {componentCount(project.componentCount)}
                </span>
                <span className="w-24">
                  <ProjectStatusIndicator status={project.status} />
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ProjectSummarySkeleton() {
  return (
    <div role="status">
      <span className="sr-only">{text.loading}</span>
      <Skeleton aria-hidden className="h-24" />
    </div>
  );
}

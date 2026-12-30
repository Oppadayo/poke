import type { Metadata } from "next";
import { Suspense } from "react";
import { loadProject } from "@/modules/catalog/infrastructure/load-project";
import { ProjectDocumentation } from "@/modules/documentation/presentation/components/project-documentation";
import { ProjectEnvironments } from "@/modules/environments/presentation/components/project-environments";
import { ProjectRepositories } from "@/modules/repositories/presentation/components/project-repositories";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";
import { ProjectDetailView } from "@/modules/catalog/presentation/views/project-detail-view";

type Props = PageProps<"/catalog/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await loadProject((await params).slug)).name };
}

async function ProjectDetail({ params }: Pick<Props, "params">) {
  const project = await loadProject((await params).slug);
  return (
    <>
      <ProjectDetailView project={project} />
      <ProjectEnvironments projectId={project.id} />
      <ProjectRepositories projectId={project.id} />
      <ProjectDocumentation projectId={project.id} />
    </>
  );
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <ProjectDetail params={params} />
    </Suspense>
  );
}

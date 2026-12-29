import type { Metadata } from "next";
import { Suspense } from "react";
import { loadProject } from "@/modules/catalog/infrastructure/load-project";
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
      <ProjectRepositories projectId={project.id} />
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

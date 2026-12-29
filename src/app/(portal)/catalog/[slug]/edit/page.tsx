import type { Metadata } from "next";
import { Suspense } from "react";
import { loadProject } from "@/modules/catalog/infrastructure/load-project";
import { ListSkeleton } from "@/modules/catalog/presentation/components/list-skeleton";
import { ProjectForm } from "@/modules/catalog/presentation/components/project-form";
import { PageHeader } from "@/shared/components/common/page-header";
import { ResetOnNavigation } from "@/shared/components/common/reset-on-navigation";
import { messages } from "@/shared/i18n";

type Props = PageProps<"/catalog/[slug]/edit">;

export const metadata: Metadata = { title: messages.catalog.editProject };

async function EditProject({ params }: Pick<Props, "params">) {
  const project = await loadProject((await params).slug);
  return (
    <ResetOnNavigation>
      <ProjectForm project={project} />
    </ResetOnNavigation>
  );
}

export default function Page({ params }: Props) {
  return (
    <>
      <PageHeader title={messages.catalog.editProject} />
      <Suspense fallback={<ListSkeleton />}>
        <EditProject params={params} />
      </Suspense>
    </>
  );
}

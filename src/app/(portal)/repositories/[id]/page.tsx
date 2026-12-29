import type { Metadata } from "next";
import { Suspense } from "react";
import { loadRepository } from "@/modules/repositories/infrastructure/load-repository";
import { RepositoryDetailView } from "@/modules/repositories/presentation/views/repository-detail-view";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";

type Props = PageProps<"/repositories/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await loadRepository((await params).id)).fullName };
}

async function RepositoryDetail({ params }: Pick<Props, "params">) {
  const repository = await loadRepository((await params).id);
  return <RepositoryDetailView repository={repository} />;
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <RepositoryDetail params={params} />
    </Suspense>
  );
}

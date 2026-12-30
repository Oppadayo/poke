import type { Metadata } from "next";
import { Suspense } from "react";
import { loadEnvironment } from "@/modules/environments/infrastructure/load-environment";
import { EnvironmentDetailView } from "@/modules/environments/presentation/views/environment-detail-view";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";

type Props = PageProps<"/environments/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await loadEnvironment((await params).id)).name };
}

async function EnvironmentDetail({ params }: Pick<Props, "params">) {
  const environment = await loadEnvironment((await params).id);
  return <EnvironmentDetailView environment={environment} />;
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <EnvironmentDetail params={params} />
    </Suspense>
  );
}

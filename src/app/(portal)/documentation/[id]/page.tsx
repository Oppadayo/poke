import type { Metadata } from "next";
import { Suspense } from "react";
import { loadDocumentation } from "@/modules/documentation/infrastructure/load-documentation";
import { DocumentationDetailView } from "@/modules/documentation/presentation/views/documentation-detail-view";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";

type Props = PageProps<"/documentation/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await loadDocumentation((await params).id)).title };
}

async function DocumentationDetail({ params }: Pick<Props, "params">) {
  const document = await loadDocumentation((await params).id);
  return <DocumentationDetailView document={document} />;
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <DocumentationDetail params={params} />
    </Suspense>
  );
}

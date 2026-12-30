import type { Metadata } from "next";
import { Suspense } from "react";
import { loadDocumentation } from "@/modules/documentation/infrastructure/load-documentation";
import { DocumentationForm } from "@/modules/documentation/presentation/components/documentation-form";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";
import { PageHeader } from "@/shared/components/common/page-header";
import { ResetOnNavigation } from "@/shared/components/common/reset-on-navigation";
import { messages } from "@/shared/i18n";

type Props = PageProps<"/documentation/[id]/edit">;

export const metadata: Metadata = { title: messages.documentation.edit };

async function EditDocumentation({ params }: Pick<Props, "params">) {
  const document = await loadDocumentation((await params).id);
  return (
    <ResetOnNavigation>
      <DocumentationForm document={document} />
    </ResetOnNavigation>
  );
}

export default function Page({ params }: Props) {
  return (
    <>
      <PageHeader title={messages.documentation.edit} />
      <Suspense fallback={<ListSkeleton />}>
        <EditDocumentation params={params} />
      </Suspense>
    </>
  );
}

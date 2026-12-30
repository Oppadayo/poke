import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { RefreshAllButton } from "@/modules/documentation/presentation/components/documentation-actions";
import { DocumentationListView } from "@/modules/documentation/presentation/views/documentation-list-view";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";
import { PageHeader } from "@/shared/components/common/page-header";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";

const { name, description } = messages.modules.documentation;
const text = messages.documentation;

export const metadata: Metadata = { title: name };

export default function Page() {
  return (
    <>
      <PageHeader
        title={name}
        description={description}
        actions={
          <div className="flex flex-wrap gap-2">
            <RefreshAllButton />
            <Button asChild variant="outline">
              <Link href="/documentation/new">{text.create}</Link>
            </Button>
            <Button asChild>
              <Link href="/documentation/import">{text.import.action}</Link>
            </Button>
          </div>
        }
      />
      <Suspense fallback={<ListSkeleton />}>
        <DocumentationListView />
      </Suspense>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SyncButton } from "@/modules/integrations/presentation/components/sync-button";
import { RepositoryListView } from "@/modules/repositories/presentation/views/repository-list-view";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";
import { PageHeader } from "@/shared/components/common/page-header";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";

const { name, description } = messages.modules.repositories;

export const metadata: Metadata = { title: name };

export default function Page() {
  return (
    <>
      <PageHeader
        title={name}
        description={description}
        actions={
          <div className="flex flex-wrap gap-2">
            <SyncButton />
            <Button asChild>
              <Link href="/repositories/import">
                {messages.repositories.import.action}
              </Link>
            </Button>
          </div>
        }
      />
      <Suspense fallback={<ListSkeleton />}>
        <RepositoryListView />
      </Suspense>
    </>
  );
}

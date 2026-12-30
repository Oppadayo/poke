import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CheckAllButton } from "@/modules/environments/presentation/components/check-button";
import { EnvironmentListView } from "@/modules/environments/presentation/views/environment-list-view";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";
import { PageHeader } from "@/shared/components/common/page-header";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";

const { name, description } = messages.modules.environments;
const text = messages.environments;

export const metadata: Metadata = { title: name };

export default function Page() {
  return (
    <>
      <PageHeader
        title={name}
        description={description}
        actions={
          <div className="flex flex-wrap gap-2">
            <CheckAllButton />
            <Button asChild>
              <Link href="/environments/new">{text.create}</Link>
            </Button>
          </div>
        }
      />
      <Suspense fallback={<ListSkeleton />}>
        <EnvironmentListView />
      </Suspense>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ListSkeleton } from "@/modules/catalog/presentation/components/list-skeleton";
import { ProjectListView } from "@/modules/catalog/presentation/views/project-list-view";
import { PageHeader } from "@/shared/components/common/page-header";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";

const { name, description } = messages.modules.catalog;

export const metadata: Metadata = { title: name };

export default function Page() {
  return (
    <>
      <PageHeader
        title={name}
        description={description}
        actions={
          <Button asChild>
            <Link href="/catalog/new">{messages.catalog.newProject}</Link>
          </Button>
        }
      />
      <Suspense fallback={<ListSkeleton />}>
        <ProjectListView />
      </Suspense>
    </>
  );
}

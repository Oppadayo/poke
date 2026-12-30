import type { Metadata } from "next";
import { Suspense } from "react";
import { loadEnvironment } from "@/modules/environments/infrastructure/load-environment";
import { EnvironmentForm } from "@/modules/environments/presentation/components/environment-form";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";
import { PageHeader } from "@/shared/components/common/page-header";
import { ResetOnNavigation } from "@/shared/components/common/reset-on-navigation";
import { messages } from "@/shared/i18n";

type Props = PageProps<"/environments/[id]/edit">;

export const metadata: Metadata = { title: messages.environments.edit };

async function EditEnvironment({ params }: Pick<Props, "params">) {
  const environment = await loadEnvironment((await params).id);
  return (
    <ResetOnNavigation>
      <EnvironmentForm environment={environment} />
    </ResetOnNavigation>
  );
}

export default function Page({ params }: Props) {
  return (
    <>
      <PageHeader title={messages.environments.edit} />
      <Suspense fallback={<ListSkeleton />}>
        <EditEnvironment params={params} />
      </Suspense>
    </>
  );
}

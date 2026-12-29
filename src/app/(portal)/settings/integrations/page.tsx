import type { Metadata } from "next";
import { IntegrationListView } from "@/modules/integrations/presentation/views/integration-list-view";
import { PageHeader } from "@/shared/components/common/page-header";
import { messages } from "@/shared/i18n";

const { title, description } = messages.integrations;

export const metadata: Metadata = { title };

export default function Page() {
  return (
    <>
      <PageHeader title={title} description={description} />
      <IntegrationListView />
    </>
  );
}

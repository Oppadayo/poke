import type { Metadata } from "next";
import { ImportView } from "@/modules/repositories/presentation/views/import-view";
import { PageHeader } from "@/shared/components/common/page-header";
import { ResetOnNavigation } from "@/shared/components/common/reset-on-navigation";
import { messages } from "@/shared/i18n";

const { title, description } = messages.repositories.import;

export const metadata: Metadata = { title };

export default function Page() {
  return (
    <>
      <PageHeader title={title} description={description} />
      <ResetOnNavigation>
        <ImportView />
      </ResetOnNavigation>
    </>
  );
}

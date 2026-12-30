import type { Metadata } from "next";
import { DocumentationImportView } from "@/modules/documentation/presentation/views/documentation-import-view";
import { PageHeader } from "@/shared/components/common/page-header";
import { ResetOnNavigation } from "@/shared/components/common/reset-on-navigation";
import { messages } from "@/shared/i18n";

export const metadata: Metadata = {
  title: messages.documentation.import.title,
};

export default function Page() {
  return (
    <>
      <PageHeader
        title={messages.documentation.import.title}
        description={messages.documentation.import.description}
      />
      <ResetOnNavigation>
        <DocumentationImportView />
      </ResetOnNavigation>
    </>
  );
}

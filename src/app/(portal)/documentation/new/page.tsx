import type { Metadata } from "next";
import { DocumentationForm } from "@/modules/documentation/presentation/components/documentation-form";
import { PageHeader } from "@/shared/components/common/page-header";
import { ResetOnNavigation } from "@/shared/components/common/reset-on-navigation";
import { messages } from "@/shared/i18n";

export const metadata: Metadata = { title: messages.documentation.create };

export default function Page() {
  return (
    <>
      <PageHeader title={messages.documentation.create} />
      <ResetOnNavigation>
        <DocumentationForm />
      </ResetOnNavigation>
    </>
  );
}

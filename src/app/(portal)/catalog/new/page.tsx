import type { Metadata } from "next";
import { ProjectForm } from "@/modules/catalog/presentation/components/project-form";
import { PageHeader } from "@/shared/components/common/page-header";
import { ResetOnNavigation } from "@/shared/components/common/reset-on-navigation";
import { messages } from "@/shared/i18n";

export const metadata: Metadata = { title: messages.catalog.newProject };

export default function Page() {
  return (
    <>
      <PageHeader title={messages.catalog.newProject} />
      <ResetOnNavigation>
        <ProjectForm />
      </ResetOnNavigation>
    </>
  );
}

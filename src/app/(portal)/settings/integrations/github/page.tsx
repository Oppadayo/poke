import type { Metadata } from "next";
import { GitHubView } from "@/modules/integrations/presentation/views/github-view";
import { PageHeader } from "@/shared/components/common/page-header";
import { messages } from "@/shared/i18n";

export const metadata: Metadata = { title: "GitHub" };

export default function Page() {
  return (
    <>
      <PageHeader
        title="GitHub"
        description={messages.integrations.github.description}
      />
      <GitHubView />
    </>
  );
}

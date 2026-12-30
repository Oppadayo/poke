import type { Metadata } from "next";
import { EnvironmentForm } from "@/modules/environments/presentation/components/environment-form";
import { PageHeader } from "@/shared/components/common/page-header";
import { ResetOnNavigation } from "@/shared/components/common/reset-on-navigation";
import { messages } from "@/shared/i18n";

export const metadata: Metadata = { title: messages.environments.create };

export default function Page() {
  return (
    <>
      <PageHeader title={messages.environments.create} />
      <ResetOnNavigation>
        <EnvironmentForm />
      </ResetOnNavigation>
    </>
  );
}

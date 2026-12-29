import type { Metadata } from "next";
import { ThemeField } from "@/modules/settings/presentation/components/theme-field";
import { PageHeader } from "@/shared/components/common/page-header";
import { Section } from "@/shared/components/common/section";
import { messages } from "@/shared/i18n";

const { name, description } = messages.modules.settings;

export const metadata: Metadata = { title: name };

export default function Page() {
  return (
    <>
      <PageHeader title={name} description={description} />
      <Section id="appearance" title={messages.settings.appearance}>
        <ThemeField />
      </Section>
    </>
  );
}

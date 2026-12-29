import type { Metadata } from "next";
import Link from "next/link";
import { ThemeField } from "@/modules/settings/presentation/components/theme-field";
import { PageHeader } from "@/shared/components/common/page-header";
import { Section } from "@/shared/components/common/section";
import { Button } from "@/shared/components/ui/button";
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
      <Section id="integrations" title={messages.integrations.title}>
        <p className="mb-4 max-w-[65ch] text-muted-foreground">
          {messages.integrations.description}
        </p>
        <Button asChild variant="outline">
          <Link href="/settings/integrations">
            {messages.integrations.manage}
          </Link>
        </Button>
      </Section>
    </>
  );
}

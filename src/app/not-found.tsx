import Link from "next/link";
import { PageHeader } from "@/shared/components/common/page-header";
import { AppShell } from "@/shared/components/layout/app-shell";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";

export default function NotFound() {
  const { notFoundTitle, notFoundDescription, backToOverview } =
    messages.feedback;
  return (
    <AppShell>
      <PageHeader title={notFoundTitle} description={notFoundDescription} />
      <Button asChild>
        <Link href="/overview">{backToOverview}</Link>
      </Button>
    </AppShell>
  );
}

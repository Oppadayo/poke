import Link from "next/link";
import { PageHeader } from "@/shared/components/common/page-header";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";

export default function EnvironmentNotFound() {
  const { notFoundTitle, notFoundDescription, backToList } =
    messages.environments;
  return (
    <>
      <PageHeader title={notFoundTitle} description={notFoundDescription} />
      <Button asChild>
        <Link href="/environments">{backToList}</Link>
      </Button>
    </>
  );
}

import Link from "next/link";
import { PageHeader } from "@/shared/components/common/page-header";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";

export default function ProjectNotFound() {
  const { notFoundTitle, notFoundDescription, backToCatalog } =
    messages.catalog;
  return (
    <>
      <PageHeader title={notFoundTitle} description={notFoundDescription} />
      <Button asChild>
        <Link href="/catalog">{backToCatalog}</Link>
      </Button>
    </>
  );
}

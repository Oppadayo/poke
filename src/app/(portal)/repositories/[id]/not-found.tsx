import Link from "next/link";
import { PageHeader } from "@/shared/components/common/page-header";
import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";

export default function RepositoryNotFound() {
  const { notFoundTitle, notFoundDescription, backToList } =
    messages.repositories;
  return (
    <>
      <PageHeader title={notFoundTitle} description={notFoundDescription} />
      <Button asChild>
        <Link href="/repositories">{backToList}</Link>
      </Button>
    </>
  );
}

import Link from "next/link";
import { cn } from "@/shared/utils/cn";

export function RepositoryLink({
  repository,
  className,
}: {
  repository: { id: string; fullName: string };
  className?: string;
}) {
  return (
    <Link
      href={`/repositories/${repository.id}`}
      className={cn(
        "font-medium wrap-anywhere underline decoration-input underline-offset-4 hover:decoration-foreground",
        className,
      )}
    >
      {repository.fullName}
    </Link>
  );
}

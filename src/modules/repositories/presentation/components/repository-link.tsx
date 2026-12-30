import { RecordLink } from "@/shared/components/common/record-link";

export function RepositoryLink({
  repository,
  className,
}: {
  repository: { id: string; fullName: string };
  className?: string;
}) {
  return (
    <RecordLink href={`/repositories/${repository.id}`} className={className}>
      {repository.fullName}
    </RecordLink>
  );
}

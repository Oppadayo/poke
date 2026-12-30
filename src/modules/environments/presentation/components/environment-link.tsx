import { RecordLink } from "@/shared/components/common/record-link";

export function EnvironmentLink({
  environment: { id, name },
}: {
  environment: { id: string; name: string };
}) {
  return <RecordLink href={`/environments/${id}`}>{name}</RecordLink>;
}

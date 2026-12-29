import { Skeleton } from "@/shared/components/ui/skeleton";
import { messages } from "@/shared/i18n";

export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div role="status">
      <span className="sr-only">{messages.feedback.loading}</span>
      <div aria-hidden className="space-y-3">
        {Array.from({ length: rows }, (_, index) => (
          <Skeleton key={index} className="h-10" />
        ))}
      </div>
    </div>
  );
}

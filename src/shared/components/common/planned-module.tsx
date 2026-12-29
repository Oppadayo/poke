import Link from "next/link";
import { messages } from "@/shared/i18n";
import type { ModuleId } from "@/shared/navigation/modules";
import { Button } from "@/shared/components/ui/button";
import { EmptyState } from "./empty-state";
import { PageHeader } from "./page-header";

export function PlannedModule({ moduleId }: { moduleId: ModuleId }) {
  const { name, description } = messages.modules[moduleId];
  return (
    <>
      <PageHeader title={name} />
      <div className="border-t pt-4">
        <EmptyState
          title={messages.feedback.plannedTitle}
          description={description}
          action={
            <Button asChild variant="outline">
              <Link href="/overview">{messages.feedback.backToOverview}</Link>
            </Button>
          }
        />
      </div>
    </>
  );
}

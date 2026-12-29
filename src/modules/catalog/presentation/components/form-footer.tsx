import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";

interface FormFooterProps {
  isSaving: boolean;
  submitLabel: string;
  error?: string;
  cancel: React.ReactNode;
}

export function FormFooter({
  isSaving,
  submitLabel,
  error,
  cancel,
}: FormFooterProps) {
  return (
    <div className="space-y-4">
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={isSaving}>
          {isSaving ? messages.actions.saving : submitLabel}
        </Button>
        {cancel}
      </div>
    </div>
  );
}

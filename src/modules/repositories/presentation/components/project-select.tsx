import { Field } from "@/shared/components/common/field";
import { Select } from "@/shared/components/ui/form-controls";
import { messages } from "@/shared/i18n";
import { useProjectOptions } from "../hooks/use-repository-queries";

interface ProjectSelectProps {
  value: string;
  onChange: (id: string) => void;
  emptyLabel: string;
  /** Shown while the options load, so the current choice is never blank. */
  current?: { id: string; name: string } | null;
  errorCode?: string;
  required?: boolean;
}

export function ProjectSelect({
  value,
  onChange,
  emptyLabel,
  current,
  errorCode,
  required,
}: ProjectSelectProps) {
  const { data } = useProjectOptions();
  const options = Object.fromEntries([
    ["", emptyLabel],
    ...(current ? [[current.id, current.name]] : []),
    ...(data?.items.map(({ id, name }) => [id, name]) ?? []),
  ]);
  return (
    <Field
      label={messages.repositories.fields.project}
      errorCode={errorCode}
      className="max-w-sm"
    >
      {(control) => (
        <Select
          {...control}
          options={options}
          value={value}
          required={required}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </Field>
  );
}

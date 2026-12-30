"use client";

import { Field } from "@/shared/components/common/field";
import { Select } from "@/shared/components/ui/form-controls";
import { messages } from "@/shared/i18n";
import {
  useComponentOptions,
  useProjectOptions,
} from "../hooks/use-catalog-queries";

const text = messages.catalog.link;

interface Option {
  id: string;
  name: string;
}

/** Empty strings mean that nothing was chosen. */
export interface LinkValue {
  projectId: string;
  componentId: string;
}

interface CatalogLinkFieldsProps {
  value: LinkValue;
  onChange: (value: LinkValue) => void;
  /** Shown while the options load, so the saved choice is never blank. */
  current?: { project: Option | null; component: Option | null };
  errorCodes?: { projectId?: string; componentId?: string };
  required?: "project" | "component";
  hideComponent?: boolean;
  /** Receives the field to correct when the required choice is missing. */
  focusRef?: React.Ref<HTMLSelectElement>;
}

const toOptions = (
  emptyLabel: string,
  current: Option | null | undefined,
  items: Option[] = [],
) =>
  Object.fromEntries([
    ["", emptyLabel],
    ...[...(current ? [current] : []), ...items].map(({ id, name }) => [
      id,
      name,
    ]),
  ]);

/** Chooses a project and one of its components. */
export function CatalogLinkFields({
  value: { projectId, componentId },
  onChange,
  current,
  errorCodes = {},
  required,
  hideComponent = false,
  focusRef,
}: CatalogLinkFieldsProps) {
  const projects = useProjectOptions();
  const components = useComponentOptions(hideComponent ? "" : projectId);
  const needsComponent = required === "component";

  return (
    <>
      <Field
        label={messages.catalog.project}
        errorCode={errorCodes.projectId}
        className="max-w-sm"
      >
        {(control) => (
          <Select
            {...control}
            ref={needsComponent && projectId ? undefined : focusRef}
            required={Boolean(required)}
            options={toOptions(
              required ? text.chooseProject : text.noProject,
              current?.project,
              projects.data?.items,
            )}
            value={projectId}
            onChange={(event) =>
              onChange({ projectId: event.target.value, componentId: "" })
            }
          />
        )}
      </Field>
      {!hideComponent && (
        <Field
          label={messages.catalog.component}
          errorCode={errorCodes.componentId}
          hint={
            projectId && components.data?.total === 0
              ? text.projectWithoutComponents
              : undefined
          }
          className="max-w-sm"
        >
          {(control) => (
            <Select
              {...control}
              ref={needsComponent && projectId ? focusRef : undefined}
              required={needsComponent}
              disabled={!projectId}
              options={toOptions(
                needsComponent ? text.chooseComponent : text.noComponent,
                projectId === current?.project?.id
                  ? current.component
                  : undefined,
                components.data?.items,
              )}
              value={componentId}
              onChange={(event) =>
                onChange({ projectId, componentId: event.target.value })
              }
            />
          )}
        </Field>
      )}
    </>
  );
}

import { DateText } from "@/shared/components/common/date-text";
import { messages } from "@/shared/i18n";
import type { EnvironmentDto } from "../../application/environment-dtos";
import { EnvironmentLink } from "./environment-link";
import { EnvironmentStatusIndicator } from "./environment-status";

const text = messages.environments;

const columns = [
  [text.fields.name, ""],
  [text.fields.kind, "hidden w-36 md:table-cell"],
  [text.fields.status, "w-36"],
  [text.fields.lastCheck, "hidden w-44 lg:table-cell"],
] as const;

export function EnvironmentTable({
  environments,
}: {
  environments: EnvironmentDto[];
}) {
  return (
    <table className="w-full table-fixed text-left">
      <thead className="text-xs text-muted-foreground">
        <tr>
          {columns.map(([label, className]) => (
            <th
              key={label}
              scope="col"
              className={`pr-4 pb-2 font-normal ${className}`}
            >
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {environments.map((environment) => (
          <tr key={environment.id} className="border-t align-top">
            <th scope="row" className="py-3 pr-4 font-normal">
              <EnvironmentLink environment={environment} />
              <p className="mt-1 wrap-anywhere text-muted-foreground">
                {environment.project.name} / {environment.component.name}
              </p>
              <p className="mt-1 truncate text-muted-foreground">
                {environment.url}
              </p>
            </th>
            <td className={`py-3 pr-4 ${columns[1][1]}`}>
              {text.kinds[environment.kind]}
            </td>
            <td className={`py-3 pr-4 ${columns[2][1]}`}>
              <EnvironmentStatusIndicator status={environment.status} />
            </td>
            <td className={`py-3 text-muted-foreground ${columns[3][1]}`}>
              {environment.lastCheckedAt ? (
                <DateText value={environment.lastCheckedAt} withTime />
              ) : (
                text.never
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

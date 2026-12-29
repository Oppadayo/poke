import { DateText } from "@/shared/components/common/date-text";
import { messages } from "@/shared/i18n";
import type { RepositoryDto } from "../../application/dtos/repository-dtos";
import { PipelineIndicator } from "./pipeline-indicator";
import { RepositoryLink } from "./repository-link";

const text = messages.repositories;

const columns = [
  [text.fields.name, ""],
  [text.fields.project, "hidden w-40 lg:table-cell"],
  [text.fields.pipeline, "hidden w-36 sm:table-cell"],
  [text.fields.lastPush, "hidden w-32 md:table-cell"],
] as const;

export function RepositoryTable({
  repositories,
}: {
  repositories: RepositoryDto[];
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
        {repositories.map((repository) => (
          <tr key={repository.id} className="border-t align-top">
            <th scope="row" className="py-3 pr-4 font-normal">
              <RepositoryLink repository={repository} />
              <p className="mt-1 truncate text-muted-foreground">
                {[
                  text.visibilities[repository.visibility],
                  repository.language,
                  repository.description,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </th>
            <td className={`truncate py-3 pr-4 ${columns[1][1]}`}>
              {repository.project?.name ?? (
                <span className="text-muted-foreground">{text.none}</span>
              )}
            </td>
            <td className={`py-3 pr-4 ${columns[2][1]}`}>
              <PipelineIndicator status={repository.pipelineStatus} />
            </td>
            <td className={`py-3 text-muted-foreground ${columns[3][1]}`}>
              {repository.lastPushAt ? (
                <DateText value={repository.lastPushAt} />
              ) : (
                text.none
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

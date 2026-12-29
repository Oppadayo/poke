import Link from "next/link";
import { DateText } from "@/shared/components/common/date-text";
import { messages } from "@/shared/i18n";
import type { ProjectDto } from "../../application/dtos/catalog-dtos";
import { ProjectStatusIndicator } from "./indicators";

const { fields } = messages.catalog;

export function ProjectTable({ projects }: { projects: ProjectDto[] }) {
  return (
    <table className="w-full table-fixed text-left">
      <thead className="text-xs text-muted-foreground">
        <tr>
          <th scope="col" className="pr-4 pb-2 font-normal">
            {fields.name}
          </th>
          <th scope="col" className="w-28 pb-2 font-normal">
            {fields.status}
          </th>
          <th
            scope="col"
            className="hidden w-32 pr-4 pb-2 text-right font-normal md:table-cell"
          >
            {fields.components}
          </th>
          <th
            scope="col"
            className="hidden w-32 pb-2 font-normal md:table-cell"
          >
            {fields.updatedAt}
          </th>
        </tr>
      </thead>
      <tbody>
        {projects.map((project) => (
          <tr key={project.id} className="border-t align-top">
            <th scope="row" className="py-3 pr-4 font-normal">
              <Link
                href={`/catalog/${project.slug}`}
                className="font-medium break-words underline decoration-input underline-offset-4 hover:decoration-foreground"
              >
                {project.name}
              </Link>
              {project.description && (
                <p className="mt-1 truncate text-muted-foreground">
                  {project.description}
                </p>
              )}
            </th>
            <td className="py-3">
              <ProjectStatusIndicator status={project.status} />
            </td>
            <td className="hidden py-3 pr-4 text-right tabular-nums md:table-cell">
              {project.componentCount}
            </td>
            <td className="hidden py-3 text-muted-foreground md:table-cell">
              <DateText value={project.updatedAt} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

import { getPrismaClient } from "@/core/database/client";
import { createCatalog } from "@/modules/catalog/infrastructure/catalog";
import { createDocumentation } from "@/modules/documentation/infrastructure/documentation";
import { createEnvironments } from "@/modules/environments/infrastructure/environments";
import { createRepositories } from "@/modules/repositories/infrastructure/repositories";
import { createSearch } from "../application/search";

const join = (...parts: (string | null | undefined)[]) =>
  parts.filter(Boolean).join(" / ");

export function getSearch() {
  const prisma = getPrismaClient();
  const catalog = createCatalog(prisma);
  const repositories = createRepositories(prisma);
  const documentation = createDocumentation(prisma);
  const environments = createEnvironments(prisma);

  return createSearch({
    async projects(q, pageSize) {
      const { items } = await catalog.projects.list({ q, page: 1, pageSize });
      return items.map(({ id, name, slug, description }) => ({
        id,
        title: name,
        detail: description,
        href: `/catalog/${slug}`,
      }));
    },
    async components(q, pageSize) {
      const { items } = await catalog.components.list({ q, page: 1, pageSize });
      return Promise.all(
        items.map(async ({ id, name, projectId }) => {
          const project = await catalog.projects.get(projectId);
          return {
            id,
            title: name,
            detail: project.name,
            href: `/catalog/${project.slug}`,
          };
        }),
      );
    },
    async repositories(q, pageSize) {
      const { items } = await repositories.list({ q, page: 1, pageSize });
      return items.map(({ id, fullName, description }) => ({
        id,
        title: fullName,
        detail: description,
        href: `/repositories/${id}`,
      }));
    },
    async documentation(q, limit) {
      const items = await documentation.search(q, limit);
      return items.map(({ id, title, snippet, project, component }) => ({
        id,
        title,
        detail: snippet || join(project.name, component?.name),
        href: `/documentation/${id}`,
      }));
    },
    async environments(q, pageSize) {
      const { items } = await environments.list({ q, page: 1, pageSize });
      return items.map(({ id, name, project, component }) => ({
        id,
        title: name,
        detail: join(project.name, component.name),
        href: `/environments/${id}`,
      }));
    },
  });
}

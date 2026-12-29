import { AppError } from "@/core/errors/app-error";
import type { ComponentRepository } from "../../domain/repositories/component-repository";
import type {
  ProjectFilter,
  ProjectRepository,
} from "../../domain/repositories/project-repository";
import { resolveProjectSlug } from "../../domain/slug";
import type {
  CreateProjectInput,
  UpdateProjectInput,
} from "../schemas/project-schemas";

const RECENT_PROJECTS = 5;

export function createProjectUseCases(
  projects: ProjectRepository,
  components: ComponentRepository,
) {
  async function get(id: string) {
    const project = await projects.findById(id);
    if (!project) throw new AppError("not_found");
    return project;
  }

  return {
    get,
    list: (filter: ProjectFilter) => projects.list(filter),
    findBySlug: (slug: string) => projects.findBySlug(slug),

    create: ({ slug, ...input }: CreateProjectInput) =>
      projects.create({ ...input, slug: resolveProjectSlug(input.name, slug) }),

    async update(id: string, { slug, ...input }: UpdateProjectInput) {
      if (slug === undefined) return projects.update(id, input);
      const name = input.name ?? (await get(id)).name;
      return projects.update(id, {
        ...input,
        slug: resolveProjectSlug(name, slug),
      });
    },

    delete: (id: string) => projects.delete(id),

    async summarize() {
      const [byStatus, componentCount, recent] = await Promise.all([
        projects.countByStatus(),
        components.count(),
        projects.listRecent(RECENT_PROJECTS),
      ]);
      const projectCount = Object.values(byStatus).reduce((a, b) => a + b, 0);
      return { projectCount, byStatus, componentCount, recent };
    },
  };
}

import { AppError } from "@/core/errors/app-error";
import type { ComponentRepository } from "../../domain/repositories/component-repository";
import type { ProjectRepository } from "../../domain/repositories/project-repository";

/** How other modules attach their records to the catalog. */
export interface CatalogLink {
  projectId: string | null;
  componentId: string | null;
}

/** Throws `validation_error` unless the component belongs to the project. */
export function createValidateLink(
  projects: ProjectRepository,
  components: ComponentRepository,
) {
  return async ({ projectId, componentId }: CatalogLink): Promise<void> => {
    if (projectId && !(await projects.findById(projectId))) {
      throw new AppError("validation_error", { projectId: "not_found" });
    }
    if (componentId) {
      const component = await components.findById(componentId);
      if (!component || component.projectId !== projectId) {
        throw new AppError("validation_error", { componentId: "not_found" });
      }
    }
  };
}

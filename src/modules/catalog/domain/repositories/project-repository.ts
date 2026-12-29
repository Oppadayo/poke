import type { Page, PageRequest } from "@/shared/types/page";
import type { Project, ProjectStatus } from "../entities/project";

export type ProjectData = Pick<
  Project,
  "name" | "slug" | "description" | "status"
>;

export interface ProjectFilter extends PageRequest {
  q?: string;
  status?: ProjectStatus;
}

/**
 * Writes throw `AppError`: `conflict` for a duplicate slug, `not_found` for an
 * unknown id and `project_has_components` when deletion is blocked.
 */
export interface ProjectRepository {
  list(filter: ProjectFilter): Promise<Page<Project>>;
  listRecent(limit: number): Promise<Project[]>;
  countByStatus(): Promise<Record<ProjectStatus, number>>;
  findById(id: string): Promise<Project | null>;
  findBySlug(slug: string): Promise<Project | null>;
  create(data: ProjectData): Promise<Project>;
  update(id: string, data: Partial<ProjectData>): Promise<Project>;
  delete(id: string): Promise<void>;
}

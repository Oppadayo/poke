import type { Page, PageRequest } from "@/shared/types/page";
import type {
  Component,
  ComponentLifecycle,
  ComponentType,
} from "../entities/component";

export type ComponentData = Pick<
  Component,
  "name" | "slug" | "description" | "type" | "lifecycle"
>;

export interface ComponentFilter extends PageRequest {
  projectId?: string;
  q?: string;
  type?: ComponentType;
  lifecycle?: ComponentLifecycle;
}

/**
 * Writes throw `AppError`: `conflict` for a slug already used in the project,
 * `not_found` for an unknown component and `validation_error` for an unknown
 * project. Deletion throws `component_has_environments` when blocked.
 */
export interface ComponentRepository {
  list(filter: ComponentFilter): Promise<Page<Component>>;
  count(): Promise<number>;
  findById(id: string): Promise<Component | null>;
  create(projectId: string, data: ComponentData): Promise<Component>;
  update(id: string, data: Partial<ComponentData>): Promise<Component>;
  delete(id: string): Promise<void>;
}

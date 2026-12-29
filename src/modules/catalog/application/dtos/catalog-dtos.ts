import type { Page } from "@/shared/types/page";
import type { Component } from "../../domain/entities/component";
import type { Project } from "../../domain/entities/project";

type Serialized<T> = Omit<T, "createdAt" | "updatedAt"> & {
  createdAt: string;
  updatedAt: string;
};

export type ProjectDto = Serialized<Project>;
export type ComponentDto = Serialized<Component>;

function serialize<T extends { createdAt: Date; updatedAt: Date }>(
  entity: T,
): Serialized<T> {
  return {
    ...entity,
    createdAt: entity.createdAt.toISOString(),
    updatedAt: entity.updatedAt.toISOString(),
  };
}

export const toProjectDto = (project: Project): ProjectDto =>
  serialize(project);

export const toComponentDto = (component: Component): ComponentDto =>
  serialize(component);

export function toPageDto<T, D>(page: Page<T>, toDto: (item: T) => D): Page<D> {
  return { ...page, items: page.items.map(toDto) };
}

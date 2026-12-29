import { serialize, type Serialized } from "@/shared/utils/serialize";
import type { Component } from "../../domain/entities/component";
import type { Project } from "../../domain/entities/project";

export type ProjectDto = Serialized<Project>;
export type ComponentDto = Serialized<Component>;

export const toProjectDto = (project: Project): ProjectDto =>
  serialize(project);

export const toComponentDto = (component: Component): ComponentDto =>
  serialize(component);

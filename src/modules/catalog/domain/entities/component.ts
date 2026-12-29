export const componentTypes = [
  "web",
  "api",
  "mobile",
  "service",
  "library",
] as const;
export type ComponentType = (typeof componentTypes)[number];

export const componentLifecycles = [
  "experimental",
  "production",
  "deprecated",
] as const;
export type ComponentLifecycle = (typeof componentLifecycles)[number];

export interface Component {
  id: string;
  projectId: string;
  name: string;
  slug: string;
  description: string | null;
  type: ComponentType;
  lifecycle: ComponentLifecycle;
  createdAt: Date;
  updatedAt: Date;
}

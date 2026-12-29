import { AppError } from "@/core/errors/app-error";
import type {
  ComponentFilter,
  ComponentRepository,
} from "../../domain/repositories/component-repository";
import { resolveSlug } from "../../domain/slug";
import type {
  CreateComponentInput,
  UpdateComponentInput,
} from "../schemas/component-schemas";

export function createComponentUseCases(components: ComponentRepository) {
  async function get(id: string) {
    const component = await components.findById(id);
    if (!component) throw new AppError("not_found");
    return component;
  }

  return {
    get,
    list: (filter: ComponentFilter) => components.list(filter),

    create: ({ projectId, slug, ...input }: CreateComponentInput) =>
      components.create(projectId, {
        ...input,
        slug: resolveSlug(input.name, slug),
      }),

    async update(id: string, { slug, ...input }: UpdateComponentInput) {
      if (slug === undefined) return components.update(id, input);
      const name = input.name ?? (await get(id)).name;
      return components.update(id, { ...input, slug: resolveSlug(name, slug) });
    },

    delete: (id: string) => components.delete(id),
  };
}

import { messages } from "@/shared/i18n";
import { findActiveModule, type ModuleId } from "./modules";

export interface Breadcrumb {
  href: string;
  label: string;
}

const moduleLabels: Partial<Record<ModuleId, Record<string, string>>> = {
  catalog: { new: messages.catalog.newProject },
  repositories: { import: messages.repositories.import.title },
  documentation: {
    new: messages.documentation.create,
    import: messages.documentation.import.title,
  },
  environments: { new: messages.environments.create },
  settings: { integrations: messages.integrations.title, github: "GitHub" },
};

const UUID = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/;

function getSegmentLabel(moduleId: ModuleId, segment: string) {
  if (UUID.test(segment)) return messages.shell.detailsCrumb;
  if (segment === "edit") return messages.actions.edit;
  return moduleLabels[moduleId]?.[segment] ?? segment;
}

/** Segments without a label, such as project slugs, are shown as they are. */
export function getBreadcrumbs(pathname: string): Breadcrumb[] {
  const root = { href: "/overview", label: messages.modules.overview.name };
  const active = findActiveModule(pathname);
  if (!active || active.id === "overview") return [root];

  const segments = pathname
    .slice(active.href.length)
    .split("/")
    .filter(Boolean);
  return [
    root,
    { href: active.href, label: messages.modules[active.id].name },
    ...segments.map((segment, index) => ({
      href: [active.href, ...segments.slice(0, index + 1)].join("/"),
      label: getSegmentLabel(active.id, segment),
    })),
  ];
}

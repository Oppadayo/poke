import { messages } from "@/shared/i18n";
import { findActiveModule } from "./modules";

export interface Breadcrumb {
  href: string;
  label: string;
}

const segmentLabels: Record<string, string> = {
  new: messages.catalog.newProject,
  edit: messages.catalog.editCrumb,
  import: messages.repositories.import.title,
  integrations: messages.integrations.title,
  github: "GitHub",
};

const UUID = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/;

function getSegmentLabel(segment: string) {
  if (UUID.test(segment)) return messages.shell.detailsCrumb;
  return segmentLabels[segment] ?? segment;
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
      label: getSegmentLabel(segment),
    })),
  ];
}

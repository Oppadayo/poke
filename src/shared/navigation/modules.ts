import {
  BookOpen,
  Boxes,
  GitBranch,
  LayoutList,
  Server,
  Settings,
  type LucideIcon,
} from "lucide-react";
import type { Messages } from "@/shared/i18n/pt-BR";

export type ModuleId = keyof Messages["modules"];

export interface PortalModule {
  id: ModuleId;
  href: string;
  icon: LucideIcon;
}

export const productModules: PortalModule[] = [
  { id: "overview", href: "/overview", icon: LayoutList },
  { id: "catalog", href: "/catalog", icon: Boxes },
  {
    id: "repositories",
    href: "/repositories",
    icon: GitBranch,
  },
  {
    id: "documentation",
    href: "/documentation",
    icon: BookOpen,
  },
  { id: "environments", href: "/environments", icon: Server },
];

export const settingsModule: PortalModule = {
  id: "settings",
  href: "/settings",
  icon: Settings,
};

export function findActiveModule(pathname: string): PortalModule | undefined {
  return [...productModules, settingsModule].find(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  );
}

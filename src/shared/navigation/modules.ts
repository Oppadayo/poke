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
  available: boolean;
}

export const productModules: PortalModule[] = [
  { id: "overview", href: "/overview", icon: LayoutList, available: true },
  { id: "catalog", href: "/catalog", icon: Boxes, available: false },
  {
    id: "repositories",
    href: "/repositories",
    icon: GitBranch,
    available: false,
  },
  {
    id: "documentation",
    href: "/documentation",
    icon: BookOpen,
    available: false,
  },
  { id: "environments", href: "/environments", icon: Server, available: false },
];

export const settingsModule: PortalModule = {
  id: "settings",
  href: "/settings",
  icon: Settings,
  available: true,
};

export function findActiveModule(pathname: string): PortalModule | undefined {
  return [...productModules, settingsModule].find(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  );
}

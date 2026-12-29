import { AppShell } from "@/shared/components/layout/app-shell";

export default function PortalLayout({ children }: LayoutProps<"/">) {
  return <AppShell>{children}</AppShell>;
}

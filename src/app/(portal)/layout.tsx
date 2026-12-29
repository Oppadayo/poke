import { Providers } from "@/shared/providers/providers";
import { AppShell } from "@/shared/components/layout/app-shell";

export default function PortalLayout({ children }: LayoutProps<"/">) {
  return (
    <Providers>
      <AppShell>{children}</AppShell>
    </Providers>
  );
}

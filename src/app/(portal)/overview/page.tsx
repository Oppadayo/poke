import type { Metadata } from "next";
import { OverviewView } from "@/modules/overview/presentation/views/overview-view";
import { messages } from "@/shared/i18n";

export const metadata: Metadata = { title: messages.modules.overview.name };

export default function Page() {
  return <OverviewView />;
}

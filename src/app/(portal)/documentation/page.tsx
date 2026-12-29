import type { Metadata } from "next";
import { PlannedModule } from "@/shared/components/common/planned-module";
import { messages } from "@/shared/i18n";

export const metadata: Metadata = {
  title: messages.modules.documentation.name,
};

export default function Page() {
  return <PlannedModule moduleId="documentation" />;
}

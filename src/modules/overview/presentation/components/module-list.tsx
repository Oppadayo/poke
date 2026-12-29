import Link from "next/link";
import { StatusIndicator } from "@/shared/components/common/status-indicator";
import { messages } from "@/shared/i18n";
import { productModules, settingsModule } from "@/shared/navigation/modules";

const listedModules = [...productModules, settingsModule].filter(
  ({ id }) => id !== "overview",
);

export function ModuleList() {
  const text = messages.overview.modules;
  return (
    <table className="w-full text-left">
      <thead className="text-xs text-muted-foreground">
        <tr>
          <th scope="col" className="pr-4 pb-2 font-normal">
            {text.module}
          </th>
          <th
            scope="col"
            className="hidden pr-4 pb-2 font-normal sm:table-cell"
          >
            {text.purpose}
          </th>
          <th scope="col" className="w-28 pb-2 font-normal">
            {text.status}
          </th>
        </tr>
      </thead>
      <tbody>
        {listedModules.map(({ id, href, available }) => (
          <tr key={id} className="border-t align-top">
            <th scope="row" className="py-3 pr-4 font-medium">
              <Link
                href={href}
                className="underline decoration-input underline-offset-4 hover:decoration-foreground"
              >
                {messages.modules[id].name}
              </Link>
            </th>
            <td className="hidden py-3 pr-4 text-muted-foreground sm:table-cell">
              {messages.modules[id].description}
            </td>
            <td className="py-3">
              <StatusIndicator tone={available ? "success" : "neutral"}>
                {available ? messages.shell.available : messages.shell.planned}
              </StatusIndicator>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

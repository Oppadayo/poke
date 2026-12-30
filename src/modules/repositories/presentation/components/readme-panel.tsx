import dynamic from "next/dynamic";
import { ProviderError } from "@/modules/integrations/presentation/components/provider-error";
import { ListSkeleton } from "@/shared/components/common/list-skeleton";
import { messages } from "@/shared/i18n";
import { useReadme } from "../hooks/use-repository-queries";

/** The Markdown renderer is only downloaded when this tab is opened. */
const MarkdownText = dynamic(
  () =>
    import("@/shared/components/common/markdown-text").then(
      (m) => m.MarkdownText,
    ),
  {
    loading: () => <ListSkeleton rows={6} />,
  },
);

export function ReadmePanel({ repositoryId }: { repositoryId: string }) {
  const { data, error, refetch } = useReadme(repositoryId);
  if (error) {
    return <ProviderError error={error} onRetry={() => void refetch()} />;
  }
  if (data === undefined) return <ListSkeleton rows={6} />;
  if (data === null) {
    return (
      <p className="text-muted-foreground">
        {messages.repositories.empty.readme}
      </p>
    );
  }
  return <MarkdownText {...data} />;
}

import { Button } from "@/shared/components/ui/button";
import { messages } from "@/shared/i18n";
import type { Page } from "@/shared/types/page";

interface PaginationProps {
  data: Page<unknown>;
  onPageChange: (page: number) => void;
}

export function Pagination({ data, onPageChange }: PaginationProps) {
  const { page, pageSize, total } = data;
  const pages = Math.ceil(total / pageSize);
  if (pages <= 1) return null;

  return (
    <nav
      aria-label={messages.actions.pagination}
      className="flex items-center justify-between gap-4 border-t pt-4"
    >
      <Button
        variant="outline"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        {messages.actions.previous}
      </Button>
      <span className="text-muted-foreground">
        {messages.actions.pageOf(page, pages)}
      </span>
      <Button
        variant="outline"
        disabled={page >= pages}
        onClick={() => onPageChange(page + 1)}
      >
        {messages.actions.next}
      </Button>
    </nav>
  );
}

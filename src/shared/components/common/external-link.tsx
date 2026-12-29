import { messages } from "@/shared/i18n";
import { cn } from "@/shared/utils/cn";

export function ExternalLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "underline decoration-input underline-offset-4 hover:decoration-foreground",
        className,
      )}
    >
      {children}
      <span className="sr-only"> {messages.actions.opensInNewTab}</span>
    </a>
  );
}

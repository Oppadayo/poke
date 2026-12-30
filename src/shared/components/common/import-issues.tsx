import Link from "next/link";
import { Button } from "@/shared/components/ui/button";

interface ImportIssuesProps {
  title: string;
  issues: { name: string; message: string }[];
  link: { href: string; label: string };
}

/** Lists what needs attention after a batch where the rest succeeded. */
export function ImportIssues({ title, issues, link }: ImportIssuesProps) {
  return (
    <div role="alert" className="mb-10 border-t pt-4">
      <h2 className="text-base font-medium">{title}</h2>
      <ul className="mt-2 mb-4 space-y-2">
        {issues.map(({ name, message }) => (
          <li key={name}>
            <span className="font-medium wrap-anywhere">{name}</span>
            <span className="block text-muted-foreground">{message}</span>
          </li>
        ))}
      </ul>
      <Button asChild variant="outline">
        <Link href={link.href}>{link.label}</Link>
      </Button>
    </div>
  );
}

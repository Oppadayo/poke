import Link from "next/link";
import { cn } from "@/shared/utils/cn";

/** Name of a record that opens its page. */
export function RecordLink({
  className,
  ...props
}: React.ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "font-medium wrap-anywhere underline decoration-input underline-offset-4 hover:decoration-foreground",
        className,
      )}
      {...props}
    />
  );
}

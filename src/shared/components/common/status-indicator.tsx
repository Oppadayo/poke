import { cn } from "@/shared/utils/cn";

const shapes = {
  success: "rounded-full bg-success",
  warning: "bg-warning",
  danger: "rotate-45 bg-destructive",
  neutral: "rounded-full border border-input",
};

interface StatusIndicatorProps {
  tone: keyof typeof shapes;
  children: React.ReactNode;
}

/** Shape and text carry the meaning; color only reinforces it. */
export function StatusIndicator({ tone, children }: StatusIndicatorProps) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span aria-hidden className={cn("size-2 shrink-0", shapes[tone])} />
      {children}
    </span>
  );
}

import { cn } from "@/shared/utils/cn";

const controlStyles =
  "w-full rounded-md border border-input bg-background px-3 text-base text-foreground placeholder:text-muted-foreground aria-invalid:border-destructive md:text-sm";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(controlStyles, "h-10", className)} {...props} />;
}

export function Textarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(controlStyles, "min-h-24 py-2", className)}
      {...props}
    />
  );
}

interface SelectProps extends React.ComponentProps<"select"> {
  /** Maps each value to its label, in display order. */
  options: Record<string, string>;
}

export function Select({ className, options, ...props }: SelectProps) {
  return (
    <select className={cn(controlStyles, "h-10", className)} {...props}>
      {Object.entries(options).map(([value, label]) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  );
}

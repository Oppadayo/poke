interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-start gap-4">
      <div>
        <p className="text-base font-medium">{title}</p>
        <p className="mt-1 max-w-[65ch] text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}

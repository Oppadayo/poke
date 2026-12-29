interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 pb-10">
      <div className="min-w-0">
        <h1 className="text-3xl font-semibold tracking-tight break-words">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-[65ch] text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {actions}
    </header>
  );
}

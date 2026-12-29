interface SectionProps {
  id: string;
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}

export function Section({ id, title, action, children }: SectionProps) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-x-8 gap-y-4 border-t pt-4 pb-10 lg:grid-cols-[12rem_minmax(0,1fr)]"
    >
      <div className="flex items-start justify-between gap-4 lg:flex-col lg:justify-start">
        <h2 id={id} className="font-semibold">
          {title}
        </h2>
        {action}
      </div>
      <div>{children}</div>
    </section>
  );
}

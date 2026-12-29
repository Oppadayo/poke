const formatter = new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" });

/** Server and browser may use different time zones near midnight. */
export function DateText({ value }: { value: string }) {
  return (
    <time dateTime={value} suppressHydrationWarning>
      {formatter.format(new Date(value))}
    </time>
  );
}

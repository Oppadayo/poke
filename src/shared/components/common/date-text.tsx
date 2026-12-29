const formats = {
  date: new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }),
  dateTime: new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "medium",
    timeStyle: "short",
  }),
};

interface DateTextProps {
  value: string;
  withTime?: boolean;
}

/** Server and browser may use different time zones. */
export function DateText({ value, withTime = false }: DateTextProps) {
  return (
    <time dateTime={value} suppressHydrationWarning>
      {formats[withTime ? "dateTime" : "date"].format(new Date(value))}
    </time>
  );
}

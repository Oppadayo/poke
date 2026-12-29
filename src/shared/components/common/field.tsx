"use client";

import { useId } from "react";
import { getFieldErrorMessage } from "@/shared/api/api-client";

interface ControlProps {
  id: string;
  "aria-describedby": string | undefined;
  "aria-invalid": boolean;
}

interface FieldProps {
  label: string;
  hint?: string;
  errorCode?: string;
  className?: string;
  children: (control: ControlProps) => React.ReactNode;
}

/** Links a control to its label, hint and error for assistive technology. */
export function Field({
  label,
  hint,
  errorCode,
  className,
  children,
}: FieldProps) {
  const id = useId();
  const messageId = `${id}-message`;
  const message = errorCode ? getFieldErrorMessage(errorCode) : hint;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {label}
      </label>
      {children({
        id,
        "aria-describedby": message ? messageId : undefined,
        "aria-invalid": Boolean(errorCode),
      })}
      {message && (
        <p
          id={messageId}
          className={
            errorCode
              ? "mt-1.5 text-destructive"
              : "mt-1.5 text-xs text-muted-foreground"
          }
        >
          {message}
        </p>
      )}
    </div>
  );
}

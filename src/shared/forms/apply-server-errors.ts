import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ApiError, getErrorMessage } from "@/shared/api/api-client";

/** Shows server errors next to their fields, or above the actions. */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  values: T,
  setError: UseFormSetError<T>,
) {
  const fields = error instanceof ApiError ? Object.entries(error.fields) : [];
  const known = fields.filter(([field]) => field in values);
  if (known.length === 0) {
    setError("root", { message: getErrorMessage(error) });
    return;
  }
  known.forEach(([field, message], index) =>
    setError(field as Path<T>, { message }, { shouldFocus: index === 0 }),
  );
}

import type { z } from "zod";

export type FormErrors = Record<string, string>;

export type ValidationResult<S extends z.ZodTypeAny> =
  | { success: true; data: z.infer<S> }
  | { success: false; errors: FormErrors };

/** Validates form values and keeps the first message for each field. */
export function validate<S extends z.ZodTypeAny>(schema: S, values: unknown): ValidationResult<S> {
  const result = schema.safeParse(values);
  if (result.success) return { success: true, data: result.data };
  const errors: FormErrors = {};
  for (const issue of result.error.issues) {
    const field = String(issue.path[0] ?? "form");
    if (!(field in errors)) errors[field] = issue.message;
  }
  return { success: false, errors };
}

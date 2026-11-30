import { z } from "zod";

/**
 * Zod validation for auth inputs. Organization and complaint inputs are
 * validated by stricter Zod schemas inline in their route handlers
 * (src/app/api/organizations/**), which also strip unknown fields —
 * notably `hasSsl`, `domainAgeDays` and `liveHttpStatus` are NOT accepted
 * from clients: those signals come from the server-side website probe only.
 */

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(254),
  password: z.string().min(1, "Password is required.").max(128),
});

export type LoginInput = z.infer<typeof loginSchema>;

/** Parse an unknown body against a Zod schema. Returns the first issue's
 *  message on failure so routes can reply 400 with a human-readable error. */
export function parseBody<T extends z.ZodTypeAny>(
  schema: T,
  body: unknown
): { ok: true; data: z.infer<T> } | { ok: false; error: string } {
  const result = schema.safeParse(body);
  if (result.success) return { ok: true, data: result.data };
  const first = result.error.issues[0];
  return { ok: false, error: first?.message ?? "Invalid input." };
}

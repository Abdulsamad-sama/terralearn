import { RateLimitExceededError } from "@terralearn/auth";

export type ActionErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "VALIDATION_ERROR"
  | "RATE_LIMITED"
  | "NOT_FOUND"
  | "CONFLICT"
  | "INTERNAL_ERROR";

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: ActionErrorCode; message: string };

export function validationError<T>(message: string): ActionResult<T> {
  return { ok: false, code: "VALIDATION_ERROR", message };
}

/**
 * Converts thrown errors from domain services into safe ActionResult objects
 * without exposing stack traces, database details, or secrets.
 */
export function toActionError<T>(err: unknown): ActionResult<T> {
  if (err instanceof RateLimitExceededError) {
    return {
      ok: false,
      code: "RATE_LIMITED",
      message: "Too many attempts. Please wait a few minutes and try again.",
    };
  }

  if (err instanceof Error) {
    const msg = err.message;
    if (/unauthenticated/i.test(msg)) {
      return { ok: false, code: "UNAUTHENTICATED", message: "Authentication required." };
    }
    if (/forbidden/i.test(msg)) {
      return { ok: false, code: "FORBIDDEN", message: msg };
    }
    if (/not found/i.test(msg)) {
      return { ok: false, code: "NOT_FOUND", message: msg };
    }
    if (/already|reassign|cannot exceed|invalid|expired|revoked|required|weak|short/i.test(msg)) {
      return { ok: false, code: "CONFLICT", message: msg };
    }
  }

  return {
    ok: false,
    code: "INTERNAL_ERROR",
    message: "An unexpected error occurred. Please try again.",
  };
}


import type { ErrorCode } from "@/types";

/**
 * A single typed error class used at every boundary (validation, extraction,
 * OCR, AI call, response parsing). The route handler catches AppError
 * specifically and maps it to a safe, user-facing response — no stack
 * traces or internal details ever reach the client.
 */
export class AppError extends Error {
  readonly code: ErrorCode;
  readonly httpStatus: number;

  constructor(code: ErrorCode, message: string, httpStatus = 400) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.httpStatus = httpStatus;
  }
}

/** Maps any thrown value to a safe AppError, ensuring unexpected/unknown
 *  errors never leak internal detail to the client. */
export function toSafeAppError(err: unknown): AppError {
  if (err instanceof AppError) return err;

  // Log full detail server-side only.
  console.error("Unhandled error in /api/summarize:", err);

  return new AppError(
    "UNEXPECTED",
    "Something went wrong while processing your document. Please try again.",
    500
  );
}

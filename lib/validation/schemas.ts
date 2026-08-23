import { z } from "zod";
import {
  ACCEPTED_EXTENSIONS,
  ACCEPTED_MIME_TYPES,
  MAX_FILE_SIZE_BYTES,
} from "@/lib/config/constants";

/** Validates the non-file part of the request: the summary length. */
export const SummaryLengthSchema = z.enum(["short", "medium", "long"]);

/**
 * File properties are checked imperatively in the route handler (a `File`
 * object from FormData isn't a natural Zod primitive), but the accepted
 * rules live here so validation logic isn't scattered across the codebase.
 */
export function isAcceptedMimeType(mime: string): boolean {
  return (ACCEPTED_MIME_TYPES as readonly string[]).includes(mime);
}

export function hasAcceptedExtension(filename: string): boolean {
  const lower = filename.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

export function isWithinSizeLimit(sizeBytes: number): boolean {
  return sizeBytes > 0 && sizeBytes <= MAX_FILE_SIZE_BYTES;
}

/** Validates Gemini's structured JSON response before it's trusted and
 *  returned to the client. */
export const GeminiSummarySchema = z.object({
  summary: z.string().min(1, "Summary must not be empty"),
  keyPoints: z.array(z.string().min(1)).min(1, "At least one key point is required"),
  sourceSufficient: z.boolean(),
});

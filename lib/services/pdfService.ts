import { AppError } from "@/lib/errors/AppError";
import type { ExtractedDocument } from "@/types";

/**
 * Extracts text from a PDF buffer, preserving paragraph structure as best
 * pdf-parse allows (it returns text with page breaks, which we normalize
 * into consistent paragraph spacing below).
 */
export async function extractPdfText(buffer: Buffer): Promise<ExtractedDocument> {
  let parsed: { text: string; numpages: number };

  try {
    // Lazy import: pdf-parse reads a local test file at module-init time in
    // some versions, so importing it eagerly at the top of a route file can
    // trigger unrelated filesystem access. Importing inside the function
    // keeps that side effect scoped to when we actually need it.
    const pdfParse = (await import("pdf-parse")).default;
    parsed = await pdfParse(buffer);
  } catch (err) {
    throw new AppError(
      "EXTRACTION_FAILED",
      "We couldn't read this PDF. It may be corrupted or password-protected.",
      422
    );
  }

  const normalizedText = normalizeExtractedText(parsed.text);

  return {
    text: normalizedText,
    kind: "pdf",
    pageCount: parsed.numpages,
  };
}

/** Collapses excessive whitespace from PDF extraction while keeping
 *  paragraph breaks, so downstream summarization sees readable structure. */
function normalizeExtractedText(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

import { AppError } from "@/lib/errors/AppError";
import { MIN_TEXT_LENGTH_CHARS } from "@/lib/config/constants";
import { extractPdfText } from "@/lib/services/pdfService";
import { extractImageText } from "@/lib/services/ocrService";
import type { ExtractedDocument } from "@/types";

/**
 * Orchestrates document-type detection and delegates to the right
 * extractor. This is the only module that knows both pdfService and
 * ocrService exist — callers just get normalized text back.
 */
export async function extractText(buffer: Buffer, mimeType: string): Promise<ExtractedDocument> {
  const extracted = mimeType === "application/pdf"
    ? await extractPdfText(buffer)
    : await extractImageText(buffer);

  validateExtractedText(extracted.text);
  return extracted;
}

function validateExtractedText(text: string): void {
  if (text.length === 0) {
    throw new AppError(
      "NO_TEXT",
      "We couldn't find any text in this document.",
      422
    );
  }

  if (text.length < MIN_TEXT_LENGTH_CHARS) {
    throw new AppError(
      "INSUFFICIENT_TEXT",
      "This document doesn't contain enough text to summarize meaningfully.",
      422
    );
  }
}

import { createWorker } from "tesseract.js";
import { AppError } from "@/lib/errors/AppError";
import type { ExtractedDocument } from "@/types";

/**
 * Runs OCR on an image buffer using Tesseract, as named in the assignment.
 * A fresh worker is created and terminated per request rather than pooled —
 * simpler and safe for the request volume this assessment targets; a pooled
 * worker would be a reasonable future optimization under real traffic.
 */
export async function extractImageText(buffer: Buffer): Promise<ExtractedDocument> {
  const worker = await createWorker("eng");

  try {
    const {
      data: { text },
    } = await worker.recognize(buffer);

    return {
      text: text.trim(),
      kind: "image",
    };
  } catch (err) {
    throw new AppError(
      "OCR_FAILED",
      "We couldn't extract text from this image. Try a clearer scan or photo.",
      422
    );
  } finally {
    await worker.terminate();
  }
}

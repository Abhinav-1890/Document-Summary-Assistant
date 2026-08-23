import { NextRequest, NextResponse } from "next/server";
import { AppError, toSafeAppError } from "@/lib/errors/AppError";
import {
  hasAcceptedExtension,
  isAcceptedMimeType,
  isWithinSizeLimit,
  SummaryLengthSchema,
} from "@/lib/validation/schemas";
import { extractText } from "@/lib/services/documentService";
import { summarizeDocument } from "@/lib/services/aiService";
import type { ApiErrorBody, SummaryResult } from "@/types";

// PDF parsing, OCR, and file buffering all need Node APIs and are too
// heavy for the Edge runtime — see architecture notes in next.config.ts.
export const runtime = "nodejs";

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const summaryLengthRaw = formData.get("summaryLength");

    if (!(file instanceof File)) {
      throw new AppError("INVALID_FILE", "No file was uploaded.", 400);
    }

    const lengthResult = SummaryLengthSchema.safeParse(summaryLengthRaw);
    if (!lengthResult.success) {
      throw new AppError(
        "INVALID_FILE",
        "Please choose a valid summary length (short, medium, or long).",
        400
      );
    }
    const summaryLength = lengthResult.data;

    // --- Server-side validation (never trust client-side checks alone) ---
    if (!isAcceptedMimeType(file.type)) {
      throw new AppError(
        "UNSUPPORTED_TYPE",
        "Please upload a PDF or an image file (PNG, JPG, or WEBP).",
        415
      );
    }

    if (!hasAcceptedExtension(file.name)) {
      throw new AppError(
        "UNSUPPORTED_TYPE",
        "This file's extension doesn't match a supported document type.",
        415
      );
    }

    if (!isWithinSizeLimit(file.size)) {
      throw new AppError(
        file.size === 0 ? "EMPTY_FILE" : "FILE_TOO_LARGE",
        file.size === 0
          ? "This file appears to be empty."
          : "This file is too large. Please upload a file under 15 MB.",
        413
      );
    }

    // --- Orchestration: extract → validate text → summarize ---
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const extracted = await extractText(buffer, file.type);
    const result: SummaryResult = await summarizeDocument(extracted.text, summaryLength);

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    const appError = toSafeAppError(err);
    const body: ApiErrorBody = {
      error: { code: appError.code, message: appError.message },
    };
    return NextResponse.json(body, { status: appError.httpStatus });
  }
}

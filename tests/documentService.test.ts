import { describe, expect, it, vi } from "vitest";
import { AppError } from "@/lib/errors/AppError";

vi.mock("@/lib/services/pdfService", () => ({
  extractPdfText: vi.fn(async () => ({ text: "", kind: "pdf" as const })),
}));

vi.mock("@/lib/services/ocrService", () => ({
  extractImageText: vi.fn(async () => ({
    text: "Hi",
    kind: "image" as const,
  })),
}));

describe("documentService.extractText", () => {
  it("throws NO_TEXT for a PDF that extracts to nothing", async () => {
    const { extractText } = await import("@/lib/services/documentService");
    await expect(extractText(Buffer.from(""), "application/pdf")).rejects.toMatchObject({
      code: "NO_TEXT",
    } satisfies Partial<AppError>);
  });

  it("throws INSUFFICIENT_TEXT for text below the minimum length", async () => {
    const { extractText } = await import("@/lib/services/documentService");
    await expect(extractText(Buffer.from(""), "image/png")).rejects.toMatchObject({
      code: "INSUFFICIENT_TEXT",
    } satisfies Partial<AppError>);
  });
});

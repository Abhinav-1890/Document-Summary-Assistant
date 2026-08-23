import { describe, expect, it } from "vitest";
import {
  GeminiSummarySchema,
  SummaryLengthSchema,
  hasAcceptedExtension,
  isAcceptedMimeType,
  isWithinSizeLimit,
} from "@/lib/validation/schemas";

describe("SummaryLengthSchema", () => {
  it("accepts the three valid lengths", () => {
    expect(SummaryLengthSchema.safeParse("short").success).toBe(true);
    expect(SummaryLengthSchema.safeParse("medium").success).toBe(true);
    expect(SummaryLengthSchema.safeParse("long").success).toBe(true);
  });

  it("rejects invalid or missing values", () => {
    expect(SummaryLengthSchema.safeParse("extra-long").success).toBe(false);
    expect(SummaryLengthSchema.safeParse(null).success).toBe(false);
    expect(SummaryLengthSchema.safeParse(undefined).success).toBe(false);
  });
});

describe("file validation helpers", () => {
  it("accepts supported mime types and rejects others", () => {
    expect(isAcceptedMimeType("application/pdf")).toBe(true);
    expect(isAcceptedMimeType("image/png")).toBe(true);
    expect(isAcceptedMimeType("application/x-msdownload")).toBe(false);
  });

  it("accepts supported extensions case-insensitively", () => {
    expect(hasAcceptedExtension("report.PDF")).toBe(true);
    expect(hasAcceptedExtension("scan.jpeg")).toBe(true);
    expect(hasAcceptedExtension("archive.zip")).toBe(false);
  });

  it("enforces the size window (non-empty, under the max)", () => {
    expect(isWithinSizeLimit(0)).toBe(false);
    expect(isWithinSizeLimit(1024)).toBe(true);
    expect(isWithinSizeLimit(16 * 1024 * 1024)).toBe(false);
  });
});

describe("GeminiSummarySchema", () => {
  it("accepts a well-formed AI response", () => {
    const result = GeminiSummarySchema.safeParse({
      summary: "A short summary.",
      keyPoints: ["Point one", "Point two"],
      sourceSufficient: true,
    });
    expect(result.success).toBe(true);
  });

  it("rejects a response missing required fields", () => {
    const result = GeminiSummarySchema.safeParse({
      summary: "A short summary.",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an empty keyPoints array", () => {
    const result = GeminiSummarySchema.safeParse({
      summary: "A short summary.",
      keyPoints: [],
      sourceSufficient: true,
    });
    expect(result.success).toBe(false);
  });
});

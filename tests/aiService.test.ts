import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const generateContentMock = vi.fn();

vi.mock("@google/genai", () => ({
  GoogleGenAI: vi.fn().mockImplementation(() => ({
    models: { generateContent: generateContentMock },
  })),
}));

const ORIGINAL_ENV = process.env.GEMINI_API_KEY;

beforeEach(() => {
  generateContentMock.mockReset();
  process.env.GEMINI_API_KEY = "test-key";
});

afterEach(() => {
  process.env.GEMINI_API_KEY = ORIGINAL_ENV;
});

describe("summarizeDocument", () => {
  it("returns a validated result for a well-formed Gemini response", async () => {
    generateContentMock.mockResolvedValue({
      text: JSON.stringify({
        summary: "This document discusses X and Y.",
        keyPoints: ["X happened", "Y followed"],
        sourceSufficient: true,
      }),
    });

    const { summarizeDocument } = await import("@/lib/services/aiService");
    const result = await summarizeDocument("Some document text.", "short");

    expect(result.summary).toContain("X and Y");
    expect(result.keyPoints).toHaveLength(2);
    expect(generateContentMock).toHaveBeenCalledTimes(1);
  });

  it("throws MALFORMED_AI_RESPONSE when Gemini returns invalid JSON", async () => {
    generateContentMock.mockResolvedValue({ text: "not json" });

    const { summarizeDocument } = await import("@/lib/services/aiService");
    await expect(summarizeDocument("Some text.", "short")).rejects.toMatchObject({
      code: "MALFORMED_AI_RESPONSE",
    });
  });

  it("throws MALFORMED_AI_RESPONSE when the response fails schema validation", async () => {
    generateContentMock.mockResolvedValue({
      text: JSON.stringify({ summary: "Missing key points and flag" }),
    });

    const { summarizeDocument } = await import("@/lib/services/aiService");
    await expect(summarizeDocument("Some text.", "short")).rejects.toMatchObject({
      code: "MALFORMED_AI_RESPONSE",
    });
  });

  it("chunks and makes multiple calls for text over the chunking threshold", async () => {
    generateContentMock.mockResolvedValue({
      text: JSON.stringify({
        summary: "Chunked summary.",
        keyPoints: ["A point"],
        sourceSufficient: true,
      }),
    });

    const { summarizeDocument } = await import("@/lib/services/aiService");
    const longText = "word ".repeat(20_000); // well over the 60k char threshold

    await summarizeDocument(longText, "medium");

    // At least one call per chunk plus one final synthesis call.
    expect(generateContentMock.mock.calls.length).toBeGreaterThan(1);
  });
});

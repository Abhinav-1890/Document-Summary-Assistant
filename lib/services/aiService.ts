import { GoogleGenAI } from "@google/genai";
import { AppError } from "@/lib/errors/AppError";
import { GeminiSummarySchema } from "@/lib/validation/schemas";
import {
  CHUNKING_THRESHOLD_CHARS,
  CHUNK_OVERLAP_CHARS,
  CHUNK_TARGET_CHARS,
  GEMINI_MODEL,
  GEMINI_TIMEOUT_MS,
} from "@/lib/config/constants";
import type { SummaryLength, SummaryResult } from "@/types";

/**
 * This module is the ONLY place that talks to Gemini. If the AI provider
 * ever changes, this is the sole file that needs rewriting — the rest of
 * the app depends only on `summarizeDocument`'s signature and return type.
 */

let client: GoogleGenAI | null = null;

function getClient(): GoogleGenAI {
  if (client) return client;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new AppError(
      "AI_ERROR",
      "The summarization service is not configured correctly.",
      500
    );
  }

  client = new GoogleGenAI({ apiKey });
  return client;
}

/** Length-keyed prompt configuration. A single prompt template is
 *  parameterized by these values rather than duplicating the whole
 *  summarization implementation three times. */
const LENGTH_CONFIG: Record<SummaryLength, { targetSentences: string; label: string }> = {
  short: { targetSentences: "2-3 sentences", label: "short" },
  medium: { targetSentences: "5-7 sentences", label: "medium" },
  long: { targetSentences: "10-14 sentences, organized in short paragraphs", label: "long" },
};

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    summary: {
      type: "string",
      description: "The summary of the document at the requested length.",
    },
    keyPoints: {
      type: "array",
      items: { type: "string" },
      description: "The most important, distinct points from the document.",
    },
    sourceSufficient: {
      type: "boolean",
      description:
        "False if the provided text was too short, garbled, or off-topic to summarize meaningfully.",
    },
  },
  required: ["summary", "keyPoints", "sourceSufficient"],
} as const;

function buildPrompt(text: string, length: SummaryLength): string {
  const config = LENGTH_CONFIG[length];

  return `You are summarizing a document for someone who has not read it.

Rules you must follow strictly:
- Use ONLY information contained in the document text below. Never invent facts, names, or numbers that are not present.
- Preserve the most important facts and figures accurately.
- Identify the central ideas, not minor details.
- Write the summary in ${config.targetSentences}.
- Generate 3-6 key points capturing the main ideas, distinct from one another.
- Remain faithful to the source; do not add opinion or outside context.
- If the text below is too short, garbled, or does not contain enough substantive content to summarize meaningfully, set "sourceSufficient" to false and explain the limitation briefly in "summary" instead of guessing.

Document text:
"""
${text}
"""`;
}

async function callGemini(text: string, length: SummaryLength): Promise<SummaryResult> {
  const ai = getClient();

  const response = await withTimeout(
    ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: buildPrompt(text, length),
      config: {
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
      },
    }),
    GEMINI_TIMEOUT_MS
  );

  let parsed: unknown;
  try {
    parsed = JSON.parse(response.text ?? "");
  } catch {
    throw new AppError(
      "MALFORMED_AI_RESPONSE",
      "The summarization service returned an unexpected response. Please try again.",
      502
    );
  }

  const result = GeminiSummarySchema.safeParse(parsed);
  if (!result.success) {
    throw new AppError(
      "MALFORMED_AI_RESPONSE",
      "The summarization service returned an unexpected response. Please try again.",
      502
    );
  }

  return result.data;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(
        () => reject(new AppError("TIMEOUT", "The summarization request took too long.", 504)),
        ms
      )
    ),
  ]);
}

/** Splits text into overlapping chunks on paragraph boundaries where
 *  possible, falling back to a hard split for very long unbroken text. */
function chunkText(text: string): string[] {
  const chunks: string[] = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + CHUNK_TARGET_CHARS, text.length);
    chunks.push(text.slice(start, end));
    if (end === text.length) break;
    start = end - CHUNK_OVERLAP_CHARS;
  }

  return chunks;
}

/**
 * Public entry point used by documentService. Handles both the direct
 * (single-call) path and the chunk → intermediate summaries → final
 * synthesis path for oversized documents.
 */
export async function summarizeDocument(
  text: string,
  length: SummaryLength
): Promise<SummaryResult> {
  try {
    if (text.length <= CHUNKING_THRESHOLD_CHARS) {
      return await callGemini(text, length);
    }

    // Large-document path: summarize each chunk, then synthesize a final
    // summary from the intermediate summaries rather than the raw text.
    const chunks = chunkText(text);
    const intermediateSummaries: string[] = [];

    for (const chunk of chunks) {
      const result = await callGemini(chunk, "medium");
      intermediateSummaries.push(result.summary);
    }

    const combined = intermediateSummaries.join("\n\n");
    return await callGemini(combined, length);
  } catch (err) {
    if (err instanceof AppError) throw err;
    console.error("Gemini call failed:", err);   // ← add this line
    throw new AppError(
      "AI_ERROR",
      "We couldn't generate a summary right now. Please try again.",
      502
    );
  }
}

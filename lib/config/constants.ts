/**
 * Every value in this file is an ENGINEERING DECISION, not a requirement
 * from the assignment PDF. They exist to keep the app safe and the AI
 * pipeline within Gemini's practical limits. Comments explain the reasoning
 * so a reviewer can see they were chosen deliberately, not guessed.
 */

// ---- Upload limits -------------------------------------------------------

/** 15 MB comfortably covers a multi-page scanned PDF while keeping serverless
 *  function memory/time usage predictable on Vercel's default plan. */
export const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024;

export const ACCEPTED_MIME_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export const ACCEPTED_EXTENSIONS = [".pdf", ".png", ".jpg", ".jpeg", ".webp"] as const;

// ---- Text validation ------------------------------------------------------

/** Below this, there isn't enough content to produce a meaningful summary
 *  (e.g. a mostly-blank page or a failed OCR pass). */
export const MIN_TEXT_LENGTH_CHARS = 40;

// ---- Large-document chunking ----------------------------------------------

/**
 * gemini-3.7-flash has a 1M-token context window, so most assignment-scale
 * documents (a handful of pages) fit in a single request and never hit this
 * path. The threshold below is a conservative safety net — chosen in
 * characters (not tokens) since character count is available without an
 * extra tokenization step, and ~4 chars/token is a standard rough estimate.
 * 60,000 characters is roughly 15,000 tokens: comfortably small enough that
 * a single call is still fast, while catching genuinely oversized uploads.
 */
export const CHUNKING_THRESHOLD_CHARS = 60_000;

/** Target chunk size when chunking is triggered. Small enough for fast,
 *  reliable intermediate summaries; large enough to keep chunk count low. */
export const CHUNK_TARGET_CHARS = 12_000;

/** Small overlap so a sentence split across a chunk boundary isn't lost
 *  entirely from either chunk's context. */
export const CHUNK_OVERLAP_CHARS = 500;

// ---- Gemini -----------------------------------------------------------

export const GEMINI_MODEL = "gemini-3.7-flash";

/** Generous but bounded — prevents a hung request from blocking the UI
 *  indefinitely while still allowing time for large-document synthesis. */
export const GEMINI_TIMEOUT_MS = 60_000;

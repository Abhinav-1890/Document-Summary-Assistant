export type SummaryLength = "short" | "medium" | "long";

export type DocumentKind = "pdf" | "image";

export interface ExtractedDocument {
  text: string;
  kind: DocumentKind;
  pageCount?: number;
}

export interface SummaryResult {
  summary: string;
  keyPoints: string[];
  sourceSufficient: boolean;
}

export interface ApiErrorBody {
  error: {
    code: ErrorCode;
    message: string;
  };
}

export type ErrorCode =
  | "INVALID_FILE"
  | "FILE_TOO_LARGE"
  | "EMPTY_FILE"
  | "UNSUPPORTED_TYPE"
  | "EXTRACTION_FAILED"
  | "OCR_FAILED"
  | "NO_TEXT"
  | "INSUFFICIENT_TEXT"
  | "AI_ERROR"
  | "MALFORMED_AI_RESPONSE"
  | "TIMEOUT"
  | "UNEXPECTED";

/** Progress stages surfaced to the UI while a single /api/summarize call is in flight. */
export type ProcessingStage =
  | "idle"
  | "uploading"
  | "extracting"
  | "summarizing"
  | "done"
  | "error";

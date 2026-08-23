# Document Summary Assistant

A web application that accepts a PDF or scanned-image document and generates a
faithful, structured summary — short, medium, or long — with key points, using
Gemini. Built as a technical assessment for a Software Engineering internship.

## Problem Statement

Reading full documents to extract their essential meaning is slow. This app
lets a user upload a PDF or image of a document and receive a summary at
their chosen length, along with the key points, in seconds — without the
source document leaving the server unnecessarily and without exposing any
API credentials to the browser.

## Features

- Upload via drag-and-drop or file picker
- Accepts PDF and image files (PNG, JPG, WEBP)
- PDF text extraction with formatting/structure preserved
- OCR (Tesseract) for scanned/image documents
- Short, medium, and long summary modes
- Key points and main ideas extracted alongside the summary
- Large-document handling via chunking + hierarchical synthesis
- Full loading-state feedback (uploading → extracting → summarizing)
- Clear, plain-language error messages for every failure mode
- Mobile-responsive, accessible interface

## Architecture

A single Next.js application (frontend + API in one deployable unit). The
entire document pipeline runs behind **one** endpoint, `POST /api/summarize`,
which accepts the file and the chosen summary length together and returns
the final result. The browser never receives the raw extracted document text
— only the final summary and key points.

```
[Browser] --file + summaryLength--> POST /api/summarize (Node.js runtime)
                                          |
                                    documentService
                                     /          \
                              pdfService     ocrService
                                     \          /
                                   extracted text
                                          |
                                     aiService (Gemini)
                                          |
                              { summary, keyPoints, sourceSufficient }
                                          |
                                     [Browser renders result]
```

Layers are separated by responsibility:

- **`app/`** — pages and the single API route (thin: parsing, validation
  calls, orchestration, response mapping — no business logic)
- **`components/`** — presentational UI only, no direct API or file-parsing
  logic
- **`lib/services/`** — `documentService` (orchestration + type detection),
  `pdfService`, `ocrService`, `aiService` (the only module that talks to
  Gemini — the intended swap point for a future provider change)
- **`lib/validation/`** — Zod schemas shared by the request and the AI
  response boundary
- **`lib/errors/`** — a single typed `AppError` class used at every boundary
- **`lib/config/`** — engineering-decision constants (size limits, chunking
  thresholds), explicitly commented as decisions, not requirements

## Technology Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS |
| AI | Gemini API, `gemini-3.7-flash`, via `@google/genai` |
| PDF parsing | `pdf-parse` |
| OCR | `tesseract.js` (Tesseract) |
| Validation | Zod |
| Testing | Vitest |
| Hosting | Vercel |

## Directory Structure

```
app/
  page.tsx              # main upload → summary UI
  layout.tsx
  globals.css
  api/summarize/route.ts  # the only required API route
components/
  upload/                # Dropzone, FilePreview
  summary/                # LengthSelector, SummaryView, KeyPointsList
  ui/                     # Button, Spinner, Alert, ProgressSteps
lib/
  services/               # documentService, pdfService, ocrService, aiService
  validation/schemas.ts
  errors/AppError.ts
  config/constants.ts
types/index.ts
tests/
```

## Setup

```bash
npm install
cp .env.example .env.local
# then edit .env.local and set GEMINI_API_KEY
```

## Environment Variables

| Variable | Required | Notes |
|---|---|---|
| `GEMINI_API_KEY` | Yes | Server-side only — read in `lib/services/aiService.ts`, never sent to the browser. Get a free-tier key from Google AI Studio. |

## Local Development

```bash
npm run dev
```

Visit `http://localhost:3000`, upload a PDF or image, choose a summary
length, and click **Generate summary**.

## Application Workflow

1. User drags/drops or picks a file. Client-side checks give immediate
   feedback (UX only).
2. User selects a summary length and clicks Generate.
3. A single request (`file` + `summaryLength`) is sent to
   `POST /api/summarize`.
4. The server re-validates everything (MIME type, extension, size,
   emptiness) — client checks are never trusted.
5. The document type is detected; PDF text is extracted with `pdf-parse`,
   or OCR is run with `tesseract.js` for images.
6. Extracted text is validated for minimum length.
7. If the text is large, it's chunked, each chunk is summarized, and a
   final synthesis pass combines the intermediate summaries.
8. Gemini is called with a length-aware prompt requesting structured JSON
   output.
9. The JSON response is validated against a Zod schema before being
   trusted.
10. The browser renders the summary and key points.

## AI Implementation

All Gemini interaction lives in `lib/services/aiService.ts`. A single prompt
template is parameterized by the requested length (short/medium/long)
rather than duplicated three times. The prompt explicitly instructs the
model to use only the provided text, avoid hallucination, stay faithful to
the source, and flag (`sourceSufficient: false`) when the document doesn't
contain enough content to summarize meaningfully. Output is constrained to a
JSON schema via Gemini's structured-output support and re-validated with Zod
before use.

## Document Processing

`documentService.ts` detects document type from the verified MIME type and
delegates to `pdfService` (PDF) or `ocrService` (image). Both return a
normalized `{ text, kind }` shape so the rest of the pipeline doesn't need
to know which extractor ran.

## OCR

Images are processed with `tesseract.js` (English), run server-side inside
the Node.js runtime — never in the browser, and never on the Edge runtime,
since OCR is CPU-intensive and Edge isn't suited for it.

## Error Handling

Every boundary (validation, extraction, OCR, the Gemini call, response
parsing) throws a typed `AppError` with a specific error code. The route
handler's single catch block maps these to safe HTTP responses — no stack
traces or internal details ever reach the client. The UI converts each
error code into a plain-language message.

## Testing

Run with:

```bash
npm test
```

Covers the highest-value logic within the assessment's time budget:
schema/validation boundaries, the text-length validation gate in
`documentService`, and `aiService`'s response validation and chunking
trigger (Gemini calls are mocked — no real API key is needed to run tests).
Manual testing covered the full UI journey: PDF upload, image upload,
drag-and-drop, file picker, all three summary lengths, invalid file type,
oversized file, empty file, and mobile layout at common breakpoints.

Test documents used were sourced from public-domain material (a
Project Gutenberg text exported to PDF, and a photographed page of the
same for the OCR path) to avoid relying on copyrighted content.

## Deployment

Deployed on Vercel. The `/api/summarize` route explicitly sets
`export const runtime = "nodejs"` since PDF parsing and OCR are not
Edge-compatible. Set `GEMINI_API_KEY` in the Vercel project's Environment
Variables before deploying.

## Limitations

- OCR accuracy depends on scan quality; heavily skewed or low-resolution
  images may extract poorly.
- Very large documents rely on a chunking heuristic based on character
  count rather than true token counting, which is a reasonable
  approximation but not exact.
- No persistence — summaries are not saved between sessions, by design,
  since the assignment doesn't require accounts or storage.

## Future Improvements

- Streaming the AI response for a more responsive UI on long summaries
- True token-aware chunking instead of a character-count heuristic
- Multi-language OCR support
- Optional export of the summary (PDF/Markdown)

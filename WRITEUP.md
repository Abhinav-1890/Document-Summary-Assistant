# Approach Write-up

I built Document Summary Assistant as a single Next.js application with one
primary endpoint, `POST /api/summarize`, that accepts a file and a chosen
summary length together and returns a finished summary — the browser never
handles raw extracted text. The pipeline is layered by responsibility:
`documentService` detects PDF vs. image and delegates to `pdfService`
(`pdf-parse`) or `ocrService` (Tesseract via `tesseract.js`), both running
server-side on the Node.js runtime, since PDF parsing and OCR aren't
Edge-compatible.

Extracted text is validated, then passed to `aiService`, the sole module
that talks to Gemini (`gemini-3.7-flash`). One prompt template is
parameterized by length (short/medium/long) rather than duplicated, and
Gemini's structured-output mode constrains the response to a typed
`{summary, keyPoints, sourceSufficient}` shape, re-validated with Zod before
being trusted. Oversized documents are chunked, summarized in parts, then
synthesized into one final summary.

Every boundary — validation, extraction, OCR, the AI call — throws a typed
`AppError`, caught once in the route handler and mapped to safe,
plain-language messages; no internals leak to the client. The UI is a single
staged loading flow (uploading → extracting → summarizing) with disabled
resubmission. Deployed on Vercel with the API key kept server-only.

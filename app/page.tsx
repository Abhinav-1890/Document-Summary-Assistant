"use client";

import { useRef, useState } from "react";
import { Dropzone } from "@/components/upload/Dropzone";
import { FilePreview } from "@/components/upload/FilePreview";
import { LengthSelector } from "@/components/summary/LengthSelector";
import { SummaryView } from "@/components/summary/SummaryView";
import { KeyPointsList } from "@/components/summary/KeyPointsList";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { ProgressSteps } from "@/components/ui/ProgressSteps";
import type { ApiErrorBody, ProcessingStage, SummaryLength, SummaryResult } from "@/types";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [summaryLength, setSummaryLength] = useState<SummaryLength>("medium");
  const [stage, setStage] = useState<ProcessingStage>("idle");
  const [result, setResult] = useState<SummaryResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Timers used only to advance the staged progress indicator — the real
  // work is one server request; see architecture notes on this tradeoff.
  const stageTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const isProcessing = stage !== "idle" && stage !== "done" && stage !== "error";

  function clearStageTimers() {
    stageTimers.current.forEach(clearTimeout);
    stageTimers.current = [];
  }

  function resetAll() {
    clearStageTimers();
    setFile(null);
    setResult(null);
    setErrorMessage(null);
    setStage("idle");
  }

  async function handleGenerate() {
    if (!file || isProcessing) return;

    setErrorMessage(null);
    setResult(null);
    setStage("uploading");

    stageTimers.current.push(setTimeout(() => setStage("extracting"), 700));
    stageTimers.current.push(setTimeout(() => setStage("summarizing"), 1800));

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("summaryLength", summaryLength);

      const response = await fetch("/api/summarize", {
        method: "POST",
        body: formData,
      });

      clearStageTimers();

      if (!response.ok) {
        const body: ApiErrorBody = await response.json();
        setErrorMessage(body.error.message);
        setStage("error");
        return;
      }

      const data: SummaryResult = await response.json();
      setResult(data);
      setStage("done");
    } catch {
      clearStageTimers();
      setErrorMessage("A network error occurred. Please check your connection and try again.");
      setStage("error");
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-10 px-6 py-16 sm:py-24">
      <header>
        <p className="mb-2 font-mono text-xs uppercase tracking-wider text-ink-soft">
          Document Summary Assistant
        </p>
        <h1 className="font-display text-3xl italic text-ink sm:text-4xl">
          Turn any document into a clear, faithful summary.
        </h1>
      </header>

      <section aria-label="Upload document" className="flex flex-col gap-4">
        {!file ? (
          <Dropzone
            onFileSelected={(f) => {
              setFile(f);
              setResult(null);
              setErrorMessage(null);
              setStage("idle");
            }}
            onValidationError={setErrorMessage}
            disabled={isProcessing}
          />
        ) : (
          <FilePreview file={file} onRemove={resetAll} disabled={isProcessing} />
        )}

        {errorMessage && stage !== "done" && (
          <Alert message={errorMessage} onDismiss={() => setErrorMessage(null)} />
        )}
      </section>

      {file && (
        <section aria-label="Summary options" className="flex flex-col gap-6">
          <LengthSelector
            value={summaryLength}
            onChange={setSummaryLength}
            disabled={isProcessing}
          />

          <Button onClick={handleGenerate} disabled={isProcessing} className="w-full sm:w-auto">
            {isProcessing ? "Generating…" : "Generate summary"}
          </Button>

          <ProgressSteps stage={stage} />
        </section>
      )}

      {result && stage === "done" && (
        <section aria-label="Result" className="flex flex-col gap-8 border-t border-rule pt-8">
          <SummaryView summary={result.summary} sourceSufficient={result.sourceSufficient} />
          <KeyPointsList keyPoints={result.keyPoints} />
        </section>
      )}
    </main>
  );
}

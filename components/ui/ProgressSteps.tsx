import type { ProcessingStage } from "@/types";
import { Spinner } from "@/components/ui/Spinner";

const STAGE_LABELS: Record<Exclude<ProcessingStage, "idle" | "done" | "error">, string> = {
  uploading: "Uploading document",
  extracting: "Extracting text",
  summarizing: "Generating summary",
};

const STAGE_ORDER: Array<keyof typeof STAGE_LABELS> = [
  "uploading",
  "extracting",
  "summarizing",
];

export function ProgressSteps({ stage }: { stage: ProcessingStage }) {
  if (stage === "idle" || stage === "done" || stage === "error") return null;

  const currentIndex = STAGE_ORDER.indexOf(stage as keyof typeof STAGE_LABELS);

  return (
    <div className="flex flex-col gap-2 border border-rule bg-white/40 px-5 py-4 font-mono text-xs">
      {STAGE_ORDER.map((key, index) => {
        const isActive = index === currentIndex;
        const isComplete = index < currentIndex;

        return (
          <div
            key={key}
            className={`flex items-center gap-3 ${
              isActive ? "text-ink" : isComplete ? "text-ink-soft" : "text-ink-soft/40"
            }`}
          >
            {isActive ? (
              <Spinner className="h-3.5 w-3.5 text-accent" />
            ) : (
              <span className="inline-block h-3.5 w-3.5 text-center leading-[14px]">
                {isComplete ? "✓" : "·"}
              </span>
            )}
            <span>{STAGE_LABELS[key]}</span>
          </div>
        );
      })}
    </div>
  );
}

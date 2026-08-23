import type { SummaryLength } from "@/types";

interface LengthSelectorProps {
  value: SummaryLength;
  onChange: (value: SummaryLength) => void;
  disabled?: boolean;
}

const OPTIONS: { value: SummaryLength; label: string; hint: string }[] = [
  { value: "short", label: "Short", hint: "2-3 sentences" },
  { value: "medium", label: "Medium", hint: "5-7 sentences" },
  { value: "long", label: "Long", hint: "10-14 sentences" },
];

export function LengthSelector({ value, onChange, disabled }: LengthSelectorProps) {
  return (
    <fieldset disabled={disabled}>
      <legend className="mb-2 font-mono text-xs uppercase tracking-wider text-ink-soft">
        Summary length
      </legend>
      <div className="grid grid-cols-3 gap-2">
        {OPTIONS.map((opt) => {
          const isSelected = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              aria-pressed={isSelected}
              className={`flex flex-col items-start gap-0.5 border px-4 py-3 text-left transition-colors disabled:opacity-50 ${
                isSelected
                  ? "border-accent bg-accent-soft/30"
                  : "border-rule bg-white/40 hover:border-ink-soft"
              }`}
            >
              <span className="font-medium text-ink">{opt.label}</span>
              <span className="font-mono text-[11px] text-ink-soft">{opt.hint}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

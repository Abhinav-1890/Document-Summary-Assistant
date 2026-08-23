interface SummaryViewProps {
  summary: string;
  sourceSufficient: boolean;
}

export function SummaryView({ summary, sourceSufficient }: SummaryViewProps) {
  return (
    <div>
      <h2 className="mb-3 font-mono text-xs uppercase tracking-wider text-ink-soft">
        Summary
      </h2>
      {!sourceSufficient && (
        <p className="mb-3 border-l-2 border-accent pl-3 text-sm italic text-ink-soft">
          The document didn&apos;t contain enough substantive content for a complete summary —
          read below for details.
        </p>
      )}
      <p className="font-display text-lg leading-relaxed text-ink">{summary}</p>
    </div>
  );
}

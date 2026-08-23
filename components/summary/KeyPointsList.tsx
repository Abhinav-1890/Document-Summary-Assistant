interface KeyPointsListProps {
  keyPoints: string[];
}

export function KeyPointsList({ keyPoints }: KeyPointsListProps) {
  return (
    <div>
      <h2 className="mb-3 font-mono text-xs uppercase tracking-wider text-ink-soft">
        Key points
      </h2>
      <ul className="flex flex-col gap-3">
        {keyPoints.map((point, index) => (
          <li key={index} className="flex gap-3 border-l-2 border-accent pl-4">
            <span
              aria-hidden="true"
              className="font-display text-sm italic text-accent"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="text-sm leading-relaxed text-ink">{point}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

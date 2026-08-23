interface AlertProps {
  message: string;
  onDismiss?: () => void;
}

export function Alert({ message, onDismiss }: AlertProps) {
  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-4 border-l-2 border-accent bg-accent-soft/40 px-4 py-3 text-sm text-ink"
    >
      <span>{message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss"
          className="shrink-0 font-mono text-xs text-ink-soft hover:text-ink"
        >
          dismiss
        </button>
      )}
    </div>
  );
}

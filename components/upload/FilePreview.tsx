interface FilePreviewProps {
  file: File;
  onRemove: () => void;
  disabled?: boolean;
}

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FilePreview({ file, onRemove, disabled }: FilePreviewProps) {
  return (
    <div className="flex items-center justify-between border border-rule bg-white/40 px-5 py-4">
      <div className="flex flex-col">
        <span className="font-medium text-ink">{file.name}</span>
        <span className="font-mono text-xs text-ink-soft">{formatSize(file.size)}</span>
      </div>
      <button
        type="button"
        onClick={onRemove}
        disabled={disabled}
        className="font-mono text-xs text-ink-soft hover:text-accent disabled:opacity-40"
      >
        remove
      </button>
    </div>
  );
}

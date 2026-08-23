"use client";

import { useCallback, useRef, useState } from "react";
import { ACCEPTED_EXTENSIONS, MAX_FILE_SIZE_BYTES } from "@/lib/config/constants";

interface DropzoneProps {
  onFileSelected: (file: File) => void;
  onValidationError: (message: string) => void;
  disabled?: boolean;
}

/**
 * Client-side checks here are UX only — they let the user know immediately
 * if a file obviously won't work, but the server re-validates everything
 * independently and never trusts these results.
 */
function validateClientSide(file: File): string | null {
  const hasAcceptedExt = ACCEPTED_EXTENSIONS.some((ext) =>
    file.name.toLowerCase().endsWith(ext)
  );
  if (!hasAcceptedExt) {
    return "Please choose a PDF or an image file (PNG, JPG, or WEBP).";
  }
  if (file.size === 0) {
    return "This file appears to be empty.";
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return "This file is too large. Please choose a file under 15 MB.";
  }
  return null;
}

export function Dropzone({ onFileSelected, onValidationError, disabled }: DropzoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      const error = validateClientSide(file);
      if (error) {
        onValidationError(error);
        return;
      }
      onFileSelected(file);
    },
    [onFileSelected, onValidationError]
  );

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={(e) => {
        if (!disabled && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setIsDragActive(true);
      }}
      onDragLeave={() => setIsDragActive(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragActive(false);
        if (disabled) return;
        const file = e.dataTransfer.files?.[0];
        if (file) handleFile(file);
      }}
      className={`flex cursor-pointer flex-col items-center justify-center gap-3 border-2 border-dashed px-8 py-16 text-center transition-colors ${
        isDragActive ? "border-accent bg-accent-soft/30" : "border-rule bg-white/40"
      } ${disabled ? "cursor-not-allowed opacity-50" : "hover:border-ink-soft"}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_EXTENSIONS.join(",")}
        className="hidden"
        disabled={disabled}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
      <p className="font-display text-xl italic text-ink">Drop a document here</p>
      <p className="text-sm text-ink-soft">or click to browse — PDF, PNG, JPG, or WEBP, up to 15 MB</p>
    </div>
  );
}

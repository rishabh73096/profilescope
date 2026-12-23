"use client";

import { useRef, useState, type DragEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  UploadCloud,
} from "lucide-react";
import {
  LinkedInApiClientError,
  uploadLinkedInPdf,
  validatePdfFile,
} from "@/lib/linkedin/api";
import { cn } from "@/lib/utils";
import type { NormalizedLinkedInProfile } from "@/types/linkedin";

interface LinkedInPdfUploadProps {
  profileUrlHint?: string | null;
  onImported: (profile: NormalizedLinkedInProfile) => void;
}

export function LinkedInPdfUpload({
  profileUrlHint,
  onImported,
}: LinkedInPdfUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [consent, setConsent] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSelectFile = (selected: File | null) => {
    setError(null);
    setStatusMessage(null);
    if (!selected) {
      setFile(null);
      return;
    }

    const validationError = validatePdfFile(selected);
    if (validationError) {
      setFile(null);
      setError(validationError);
      return;
    }

    setFile(selected);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const droppedFile = event.dataTransfer.files?.[0] ?? null;
    handleSelectFile(droppedFile);
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Select a LinkedIn PDF file first.");
      return;
    }
    if (!consent) {
      setError(
        "Please confirm consent before processing your uploaded PDF document.",
      );
      return;
    }

    setIsUploading(true);
    setError(null);
    setStatusMessage("Extracting and normalizing profile text...");

    try {
      const profile = await uploadLinkedInPdf(file, consent, profileUrlHint);
      setStatusMessage("PDF parsed successfully. Review and edit fields below.");
      onImported(profile);
    } catch (err) {
      setStatusMessage(null);
      if (err instanceof LinkedInApiClientError) {
        setError(err.message);
      } else {
        setError("Failed to parse the uploaded PDF file.");
      }
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Drag & Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col items-center justify-center rounded-2xl border border-dashed p-8 text-center transition-colors",
          isDragging
            ? "border-[#3B82F6] bg-[#3B82F6]/10"
            : "border-white/[0.14] bg-[#080B12]/60 hover:border-white/[0.25]",
        )}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/[0.1] bg-[#111827]">
          <UploadCloud className="h-6 w-6 text-[#3B82F6]" />
        </div>

        <p className="mt-4 text-sm font-medium text-[#F8FAFC]">
          Drag and drop your LinkedIn PDF export here
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Supports standard text-based LinkedIn &ldquo;Save to PDF&rdquo; exports (max 5 MB)
        </p>

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          onChange={(e) => handleSelectFile(e.target.files?.[0] ?? null)}
          className="sr-only"
          aria-label="Browse LinkedIn PDF file"
        />

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-4 rounded-lg border border-white/[0.12] bg-[#111827] px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-white/[0.25] hover:text-white cursor-pointer"
        >
          Browse Files
        </button>

        {file ? (
          <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#3B82F6]/30 bg-[#3B82F6]/10 px-3 py-1.5 text-xs text-blue-200">
            <FileText className="h-3.5 w-3.5 text-[#3B82F6]" />
            <span>{file.name}</span>
            <span className="font-mono text-[11px] text-slate-400">
              ({(file.size / 1024).toFixed(1)} KB)
            </span>
          </div>
        ) : null}
      </div>

      {/* Consent Checkbox */}
      <label className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-[#080B12]/60 p-4 text-xs leading-relaxed text-slate-300 cursor-pointer">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => {
            setConsent(e.target.checked);
            if (error) setError(null);
          }}
          className="mt-0.5 h-4 w-4 rounded border-white/20 bg-[#111827] accent-[#3B82F6]"
        />
        <span>
          I confirm that I am authorized to upload this document and consent to
          ProfileScope extracting its text on the server to populate an editable
          profile preview.
        </span>
      </label>

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      ) : null}

      {statusMessage && !error ? (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-[#3B82F6]/30 bg-[#3B82F6]/10 px-4 py-3 text-xs text-blue-200"
        >
          {isUploading ? (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#3B82F6]" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          )}
          <span>{statusMessage}</span>
        </div>
      ) : null}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleUpload}
          disabled={isUploading || !file}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#3B82F6] px-5 text-sm font-medium text-white transition-colors hover:bg-[#2563EB] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {isUploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Parsing PDF...</span>
            </>
          ) : (
            <span>Extract & Preview Profile</span>
          )}
        </button>
      </div>
    </div>
  );
}

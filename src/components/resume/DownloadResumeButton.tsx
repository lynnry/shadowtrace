"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Download } from "lucide-react";
import { cn } from "@/lib/cn";

interface DownloadResumeButtonProps {
  text: string;
  filename: string;
  mimeType?: string;
  label?: string;
  downloadedLabel?: string;
}

export function DownloadResumeButton({
  text,
  filename,
  mimeType = "text/plain;charset=utf-8",
  label = "Download .txt",
  downloadedLabel = "Downloaded .txt",
}: DownloadResumeButtonProps) {
  const [downloaded, setDownloaded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleDownload = () => {
    const blob = new Blob([text], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);

    setDownloaded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setDownloaded(false), 2200);
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors",
        downloaded
          ? "border-emerald-400/50 bg-emerald-500/12 text-emerald-200"
          : "border-white/12 bg-transparent text-slate-200 hover:border-white/25 hover:text-white"
      )}
    >
      {downloaded ? (
        <Check className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Download className="h-4 w-4 text-[#367BF0]" aria-hidden="true" />
      )}
      <span>{downloaded ? downloadedLabel : label}</span>
    </button>
  );
}

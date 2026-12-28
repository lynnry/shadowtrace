"use client";

import { Check, Copy } from "lucide-react";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { cn } from "@/lib/cn";

interface CopyResumeButtonProps {
  text: string;
}

export function CopyResumeButton({ text }: CopyResumeButtonProps) {
  const { copiedKey, copy } = useCopyToClipboard(2200);
  const copied = copiedKey === "resume-text";

  return (
    <button
      type="button"
      onClick={() => copy(text, "resume-text")}
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors",
        copied
          ? "border-emerald-400/50 bg-emerald-500/12 text-emerald-200"
          : "border-white/12 bg-transparent text-slate-200 hover:border-white/25 hover:text-white"
      )}
    >
      {copied ? (
        <Check className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Copy className="h-4 w-4 text-[#367BF0]" aria-hidden="true" />
      )}
      <span>{copied ? "Copied plain text" : "Copy plain text"}</span>
    </button>
  );
}

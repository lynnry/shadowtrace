"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react";

function getErrorDigest(error: unknown): string | null {
  if (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string"
  ) {
    return (error as { digest: string }).digest;
  }
  return null;
}

export default function ErrorBoundary({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const digest = getErrorDigest(error);
  const message =
    error instanceof Error && error.message
      ? error.message
      : "An unexpected runtime exception interrupted this render.";

  useEffect(() => {
    console.error("Shadowtrace route error:", error);
  }, [error]);

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-[#05070D] px-4 text-center text-slate-100">
      <div
        className="pointer-events-none fixed inset-0 -z-10 cyber-grid opacity-40"
        aria-hidden="true"
      />
      <div className="cyber-card max-w-lg rounded-xl p-8 sm:p-10 space-y-5">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg border border-rose-500/25 bg-rose-500/[0.08]">
          <AlertTriangle
            className="h-5 w-5 text-rose-300"
            aria-hidden="true"
          />
        </div>

        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-500">
          Runtime Exception / Recovery Mode
        </p>

        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-slate-50">
          Route Interrupted
        </h1>

        <p className="text-sm text-slate-400 leading-relaxed break-words">
          {message}
        </p>

        {digest && (
          <p className="font-mono text-[10px] text-slate-600 break-all">
            digest: {digest}
          </p>
        )}

        <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-50 px-5 py-2.5 text-sm font-medium text-[#05070D] hover:bg-white transition-colors"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border border-white/12 px-5 py-2.5 text-sm font-medium text-slate-300 hover:border-white/25 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return Home</span>
          </Link>
        </div>
      </div>
    </main>
  );
}

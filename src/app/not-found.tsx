import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-[#05070D] px-4 text-center text-slate-100">
      <div
        className="pointer-events-none fixed inset-0 -z-10 cyber-grid opacity-45"
        aria-hidden="true"
      />
      <div className="cyber-card max-w-lg rounded-2xl p-8 sm:p-10 space-y-5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-400">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>

        <p className="font-mono text-xs uppercase tracking-[0.22em] text-cyan-300">
          ERR_404 // ROUTE_NOT_FOUND
        </p>

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-50">
          Target Endpoint Not Found
        </h1>

        <p className="text-sm text-slate-400 leading-relaxed">
          The requested path does not exist on this portfolio host. Return to
          the main terminal interface to continue exploring.
        </p>

        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-[#367BF0] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_24px_-6px_rgba(54,123,240,0.8)] hover:bg-[#2563EB] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return to Home</span>
          </Link>
        </div>
      </div>
    </main>
  );
}

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-[#05070D] px-4 text-center text-slate-100">
      <div
        className="pointer-events-none fixed inset-0 -z-10 cyber-grid opacity-40"
        aria-hidden="true"
      />
      <div className="cyber-card max-w-md rounded-xl p-8 sm:p-10 space-y-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-500">
          404 / Not Found
        </p>

        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-slate-50">
          Endpoint Unavailable
        </h1>

        <p className="text-sm text-slate-400 leading-relaxed">
          The requested route does not exist on this host. Return to the main
          index to continue.
        </p>

        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-50 px-5 py-2.5 text-sm font-medium text-[#05070D] hover:bg-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return Home</span>
          </Link>
        </div>
      </div>
    </main>
  );
}

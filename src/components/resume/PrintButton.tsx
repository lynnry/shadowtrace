"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-lg bg-slate-50 px-4 py-2.5 text-sm font-medium text-[#05070D] transition-colors hover:bg-white"
    >
      <Printer className="h-4 w-4" aria-hidden="true" />
      <span>Print / Save PDF</span>
    </button>
  );
}

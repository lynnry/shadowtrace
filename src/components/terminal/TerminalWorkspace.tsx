"use client";

import { useState } from "react";
import { Shield, Terminal } from "lucide-react";
import { InteractiveTerminal } from "./InteractiveTerminal";
import { CyberToolkit } from "./CyberToolkit";
import { cn } from "@/lib/cn";

type WorkspaceTab = "shell" | "lab";

export function TerminalWorkspace() {
  const [tab, setTab] = useState<WorkspaceTab>("shell");

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label="Terminal and Security Lab views"
        className="inline-flex rounded-xl border border-sky-400/20 bg-[#0A101E]/85 p-1 font-mono text-xs"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "shell"}
          onClick={() => setTab("shell")}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 transition-colors",
            tab === "shell"
              ? "bg-[#367BF0]/20 text-cyan-200 border border-[#367BF0]/45"
              : "text-slate-400 hover:text-slate-200 border border-transparent"
          )}
        >
          <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Interactive Shell (zsh)</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === "lab"}
          onClick={() => setTab("lab")}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 transition-colors",
            tab === "lab"
              ? "bg-[#367BF0]/20 text-cyan-200 border border-[#367BF0]/45"
              : "text-slate-400 hover:text-slate-200 border border-transparent"
          )}
        >
          <Shield className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Security Lab (crypto-utils)</span>
        </button>
      </div>

      {tab === "shell" ? <InteractiveTerminal /> : <CyberToolkit />}
    </div>
  );
}

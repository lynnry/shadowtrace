"use client";

import { useEffect, useState } from "react";
import { Shield, Terminal } from "lucide-react";
import { InteractiveTerminal } from "./InteractiveTerminal";
import { CyberToolkit } from "./CyberToolkit";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

type WorkspaceTab = "shell" | "lab";

export function TerminalWorkspace() {
  const [tab, setTab] = useState<WorkspaceTab>("shell");
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const onOpenWorkspace = (event: Event) => {
      const detail = (event as CustomEvent<{ tab?: WorkspaceTab }>).detail;
      const nextTab: WorkspaceTab = detail?.tab === "shell" ? "shell" : "lab";
      setTab(nextTab);
      document.getElementById("terminal")?.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    };

    window.addEventListener("shadowtrace:open-workspace", onOpenWorkspace);
    return () =>
      window.removeEventListener("shadowtrace:open-workspace", onOpenWorkspace);
  }, [reducedMotion]);

  return (
    <div className="space-y-5">
      <div
        role="tablist"
        aria-label="Terminal and Security Lab views"
        className="flex items-center gap-6 border-b border-white/[0.08] font-mono text-xs"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "shell"}
          onClick={() => setTab("shell")}
          className={cn(
            "relative -mb-px inline-flex items-center gap-2 border-b-2 pb-3 transition-colors",
            tab === "shell"
              ? "border-[#367BF0] text-slate-50"
              : "border-transparent text-slate-500 hover:text-slate-200"
          )}
        >
          <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Interactive Shell</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === "lab"}
          onClick={() => setTab("lab")}
          className={cn(
            "relative -mb-px inline-flex items-center gap-2 border-b-2 pb-3 transition-colors",
            tab === "lab"
              ? "border-[#367BF0] text-slate-50"
              : "border-transparent text-slate-500 hover:text-slate-200"
          )}
        >
          <Shield className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Security Lab</span>
        </button>
      </div>

      {tab === "shell" ? <InteractiveTerminal /> : <CyberToolkit />}
    </div>
  );
}

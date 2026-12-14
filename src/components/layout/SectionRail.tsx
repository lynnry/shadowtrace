"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

const RAIL_SECTIONS = [
  { id: "home", code: "00", label: "Init" },
  { id: "about", code: "01", label: "Whoami" },
  { id: "experience", code: "02", label: "History" },
  { id: "projects", code: "03", label: "Projects" },
  { id: "skills", code: "04", label: "Skills" },
  { id: "achievements", code: "05", label: "Vault" },
  { id: "resume", code: "06", label: "Resume" },
  { id: "terminal", code: "07", label: "Shell" },
  { id: "contact", code: "08", label: "Ping" },
] as const;

export function SectionRail() {
  const [activeId, setActiveId] = useState<string>("home");

  useEffect(() => {
    const elements = RAIL_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <aside
      aria-label="Section index rail"
      className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 xl:flex flex-col items-end gap-2"
    >
      {RAIL_SECTIONS.map((sec) => {
        const active = activeId === sec.id;
        return (
          <a
            key={sec.id}
            href={`#${sec.id}`}
            aria-current={active ? "location" : undefined}
            className="group flex items-center gap-2 py-0.5 font-mono text-[10px] transition-colors"
          >
            <span
              className={cn(
                "rounded border px-1.5 py-0.5 transition-all duration-200",
                active
                  ? "border-[#367BF0]/50 bg-[#0A101E]/95 text-cyan-300 opacity-100"
                  : "border-transparent bg-transparent text-slate-500 opacity-0 group-hover:opacity-100 group-hover:text-slate-300"
              )}
            >
              {sec.code} · {sec.label}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "block h-px transition-all duration-200",
                active
                  ? "w-6 bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.85)]"
                  : "w-3 bg-slate-700 group-hover:w-5 group-hover:bg-[#367BF0]"
              )}
            />
          </a>
        );
      })}
    </aside>
  );
}

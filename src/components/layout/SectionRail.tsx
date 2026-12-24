"use client";

import { useActiveSection } from "@/hooks/useActiveSection";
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

const RAIL_SECTION_IDS = RAIL_SECTIONS.map((section) => section.id);

export function SectionRail() {
  const [activeId] = useActiveSection(RAIL_SECTION_IDS, "home");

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
                "transition-opacity duration-200",
                active
                  ? "text-slate-200 opacity-100"
                  : "text-slate-500 opacity-0 group-hover:opacity-100 group-hover:text-slate-300"
              )}
            >
              {sec.code} {sec.label}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "block h-px transition-all duration-200",
                active
                  ? "w-5 bg-[#367BF0]"
                  : "w-2.5 bg-white/15 group-hover:w-4 group-hover:bg-white/40"
              )}
            />
          </a>
        );
      })}
    </aside>
  );
}

import Link from "next/link";
import { NAV_ITEMS, PROFILE } from "@/data/profile";
import { KaliLogo } from "./KaliLogo";

export function Footer() {
  return (
    <footer className="relative border-t border-white/[0.07] bg-[#05070D]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-9">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <KaliLogo showText={false} />
            <div className="flex items-center gap-3 font-mono text-xs text-slate-500">
              <span className="text-slate-300">{PROFILE.name}</span>
              <span aria-hidden="true">·</span>
              <span>2026</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
            {NAV_ITEMS.filter((item) => item.id !== "resume").map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="transition-colors hover:text-slate-100"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/security"
              className="font-mono text-[11px] text-slate-500 transition-colors hover:text-slate-100"
            >
              security
            </Link>
            <span className="hidden md:inline font-mono text-[11px] text-slate-600">
              press ?
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

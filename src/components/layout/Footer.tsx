import { ShieldCheck } from "lucide-react";
import { NAV_ITEMS, PROFILE } from "@/data/profile";
import { KaliLogo } from "./KaliLogo";

export function Footer() {
  return (
    <footer className="relative border-t border-sky-400/12 bg-[#05070D]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <KaliLogo />
            <p className="text-xs text-slate-400 max-w-md">
              {PROFILE.education.program} — {PROFILE.education.institution}.
              Built with Next.js, TypeScript, Tailwind CSS, Motion, and GSAP.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
            {NAV_ITEMS.filter((item) => item.id !== "resume").map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="transition-colors hover:text-cyan-300"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-slate-800/80 pt-6 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-500 font-mono">
          <p>
            © 2026 {PROFILE.name}. All rights reserved.
          </p>
          <p className="inline-flex items-center gap-1.5 text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
            <span>status: learning &amp; building securely</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

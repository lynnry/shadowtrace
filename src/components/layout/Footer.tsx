import { NAV_ITEMS, PROFILE } from "@/data/profile";
import { KaliLogo } from "./KaliLogo";

export function Footer() {
  return (
    <footer className="relative border-t border-slate-800/80 bg-[#05070D]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <KaliLogo />
            <span className="hidden sm:inline text-slate-700" aria-hidden="true">
              /
            </span>
            <p className="hidden sm:block font-mono text-xs text-slate-500">
              © 2026 {PROFILE.name}
            </p>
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
          </div>

          <p className="sm:hidden font-mono text-xs text-slate-500">
            © 2026 {PROFILE.name}
          </p>
        </div>
      </div>
    </footer>
  );
}

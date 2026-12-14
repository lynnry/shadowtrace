import { cn } from "@/lib/cn";

interface SectionHeadingProps {
  index?: string;
  command: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  index,
  command,
  title,
  subtitle,
  align = "left",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "mb-12",
        align === "center" && "text-center mx-auto max-w-2xl",
        className
      )}
    >
      <div
        className={cn(
          "flex items-center gap-3 font-mono text-[11px] tracking-[0.16em] uppercase text-slate-400 mb-4",
          align === "center" && "justify-center"
        )}
      >
        {index && (
          <>
            <span className="text-[#367BF0] font-semibold">{index}</span>
            <span className="text-slate-700" aria-hidden="true">
              {"//"}
            </span>
          </>
        )}
        <span className="inline-flex items-center gap-1.5 rounded border border-slate-700/70 bg-[#080D18] px-2.5 py-0.5 text-cyan-300 normal-case tracking-normal">
          <span className="text-[#367BF0]" aria-hidden="true">
            $
          </span>
          <span>{command}</span>
        </span>
        {align === "left" && (
          <span
            className="hidden sm:block h-px flex-1 bg-gradient-to-r from-slate-800 via-slate-800/40 to-transparent"
            aria-hidden="true"
          />
        )}
      </div>

      <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-slate-50">
        {title}
      </h2>

      {subtitle && (
        <p className="mt-3 text-[15px] text-slate-400 leading-relaxed max-w-2xl">
          {subtitle}
        </p>
      )}
    </div>
  );
}

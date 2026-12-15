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
        "mb-8 sm:mb-10",
        align === "center" && "text-center mx-auto max-w-xl",
        className
      )}
    >
      <div
        className={cn(
          "flex items-center gap-2.5 font-mono text-[11px] tracking-[0.14em] uppercase text-slate-500 mb-3",
          align === "center" && "justify-center"
        )}
      >
        {index && (
          <>
            <span className="text-[#367BF0] font-semibold">{index}</span>
            <span className="text-slate-700" aria-hidden="true">
              /
            </span>
          </>
        )}
        <span className="inline-flex items-center gap-1 text-slate-400 normal-case tracking-normal">
          <span className="text-[#367BF0]" aria-hidden="true">
            $
          </span>
          <span>{command}</span>
        </span>
        {align === "left" && (
          <span
            className="hidden sm:block h-px flex-1 bg-slate-800/70"
            aria-hidden="true"
          />
        )}
      </div>

      <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-slate-50">
        {title}
      </h2>

      {subtitle && (
        <p className="mt-2 text-sm text-slate-400 leading-relaxed max-w-xl">
          {subtitle}
        </p>
      )}
    </div>
  );
}

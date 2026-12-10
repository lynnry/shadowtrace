import { cn } from "@/lib/cn";

interface SectionHeadingProps {
  command: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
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
          "inline-flex items-center gap-2 rounded-full border border-[#367BF0]/30 bg-[#0D1526]/80 px-3.5 py-1 font-mono text-xs text-cyan-300 mb-4",
          align === "center" && "justify-center"
        )}
      >
        <span className="text-[#367BF0]" aria-hidden="true">
          $
        </span>
        <span>{command}</span>
      </div>
      <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-50">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-base text-slate-400 leading-relaxed max-w-2xl">
          {subtitle}
        </p>
      )}
      <div
        className={cn(
          "mt-5 h-px w-20 bg-gradient-to-r from-[#367BF0] via-cyan-400/70 to-transparent",
          align === "center" && "mx-auto"
        )}
        aria-hidden="true"
      />
    </div>
  );
}

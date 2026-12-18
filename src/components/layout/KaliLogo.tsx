import { cn } from "@/lib/cn";

interface KaliLogoProps {
  className?: string;
  showText?: boolean;
}

export function KaliLogo({ className, showText = true }: KaliLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 group", className)}>
      <span className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-[#080C16] transition-colors duration-200 group-hover:border-[#367BF0]/60">
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-4.5 w-4.5"
          aria-hidden="true"
        >
          {/* Kali-inspired angular crest + terminal chevron */}
          <path
            d="M18 3L31 10.5V25.5L18 33L5 25.5V10.5L18 3Z"
            stroke="#367BF0"
            strokeWidth="1.5"
            fill="rgba(54, 123, 240, 0.05)"
          />
          <path
            d="M11.5 14L16.5 18L11.5 22"
            stroke="#E2E8F0"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18.5 22H24.5"
            stroke="#367BF0"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {showText && (
        <span className="flex flex-col leading-none">
          <span className="font-mono text-[13px] font-medium tracking-tight text-slate-100">
            aulia<span className="text-[#367BF0]">@</span>kali
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-slate-500 mt-0.5">
            shadowtrace
          </span>
        </span>
      )}
    </span>
  );
}

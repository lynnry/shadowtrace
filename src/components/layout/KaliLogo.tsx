import { cn } from "@/lib/cn";

interface KaliLogoProps {
  className?: string;
  showText?: boolean;
}

export function KaliLogo({ className, showText = true }: KaliLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 group", className)}>
      <span className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#367BF0]/40 bg-[#0A101E] shadow-[0_0_16px_-4px_rgba(54,123,240,0.45)] transition-all duration-300 group-hover:border-cyan-400/60 group-hover:shadow-[0_0_22px_-3px_rgba(34,211,238,0.45)]">
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          aria-hidden="true"
        >
          {/* Kali-inspired angular crest + terminal chevron */}
          <path
            d="M18 3L31 10.5V25.5L18 33L5 25.5V10.5L18 3Z"
            stroke="#367BF0"
            strokeWidth="1.6"
            fill="rgba(54, 123, 240, 0.08)"
          />
          <path
            d="M11.5 14L16.5 18L11.5 22"
            stroke="#22D3EE"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18.5 22H24.5"
            stroke="#60A5FA"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="25.5" cy="13" r="1.5" fill="#E11D48" />
        </svg>
      </span>
      {showText && (
        <span className="flex flex-col leading-none">
          <span className="font-mono text-sm font-semibold tracking-tight text-slate-100">
            aulia<span className="text-[#367BF0]">@</span>kali
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400 mt-0.5">
            shadowtrace
          </span>
        </span>
      )}
    </span>
  );
}

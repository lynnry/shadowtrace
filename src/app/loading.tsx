export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen flex-col items-center justify-center bg-[#05070D] px-4 text-slate-300"
    >
      <div className="flex items-center gap-3 border-b border-white/[0.08] pb-2 font-mono text-xs text-slate-400">
        <span
          className="h-1.5 w-1.5 rounded-full bg-[#367BF0]"
          aria-hidden="true"
        />
        <span>shadowtrace // loading</span>
      </div>
    </div>
  );
}

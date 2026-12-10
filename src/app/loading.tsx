export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen flex-col items-center justify-center bg-[#05070D] px-4 text-slate-200"
    >
      <div className="cyber-card flex items-center gap-3 rounded-xl px-5 py-3.5 font-mono text-xs text-cyan-300">
        <span
          className="h-2.5 w-2.5 rounded-full bg-[#367BF0] animate-ping"
          aria-hidden="true"
        />
        <span>initializing shadowtrace://portfolio ...</span>
      </div>
    </div>
  );
}

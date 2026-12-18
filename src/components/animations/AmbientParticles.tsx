const CROSSHAIRS = [
  { id: "nw", position: "top-24 left-6 sm:left-10" },
  { id: "ne", position: "top-24 right-6 sm:right-10" },
  { id: "sw", position: "bottom-8 left-6 sm:left-10" },
  { id: "se", position: "bottom-8 right-6 sm:right-10" },
] as const;

export function AmbientParticles() {
  return (
    <div
      className="pointer-events-none absolute inset-0 mx-auto max-w-6xl overflow-hidden"
      aria-hidden="true"
    >
      {CROSSHAIRS.map((mark) => (
        <span
          key={mark.id}
          className={`hidden md:block absolute ${mark.position} font-mono text-[11px] leading-none text-white/15 select-none`}
        >
          +
        </span>
      ))}
    </div>
  );
}

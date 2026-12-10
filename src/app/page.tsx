import { PortfolioShell } from "@/components/layout/PortfolioShell";
import { PROFILE } from "@/data/profile";

export default function HomePage() {
  return (
    <PortfolioShell>
      <section
        id="home"
        className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-4 pt-24 pb-16 sm:px-6 lg:px-8"
      >
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-cyan-300">
          {PROFILE.handle} ~/portfolio
        </p>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-slate-50 sm:text-6xl">
          {PROFILE.headline}
        </h1>
        <p className="mt-4 text-lg text-slate-300">{PROFILE.subtitle}</p>
        <p className="mt-3 max-w-2xl text-base text-slate-400">
          {PROFILE.tagline}
        </p>
      </section>
    </PortfolioShell>
  );
}

import { PortfolioShell } from "@/components/layout/PortfolioShell";
import { LightningIntro } from "@/components/animations/LightningIntro";
import { HeroSection } from "@/components/sections/HeroSection";

export default function HomePage() {
  return (
    <PortfolioShell>
      <LightningIntro />
      <HeroSection />
    </PortfolioShell>
  );
}

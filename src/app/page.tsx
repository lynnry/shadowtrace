import { PortfolioShell } from "@/components/layout/PortfolioShell";
import { LightningIntro } from "@/components/animations/LightningIntro";
import { SpiderPortraitTransform } from "@/components/animations/SpiderPortraitTransform";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";

export default function HomePage() {
  return (
    <PortfolioShell>
      <LightningIntro />
      <HeroSection portraitSlot={<SpiderPortraitTransform />} />
      <AboutSection />
    </PortfolioShell>
  );
}

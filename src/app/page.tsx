import { PortfolioShell } from "@/components/layout/PortfolioShell";
import { LightningIntro } from "@/components/animations/LightningIntro";
import { SpiderPortraitTransform } from "@/components/animations/SpiderPortraitTransform";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { AchievementsSection } from "@/components/sections/AchievementsSection";
import { ResumeSection } from "@/components/sections/ResumeSection";
import { TerminalSection } from "@/components/sections/TerminalSection";
import { ContactSection } from "@/components/sections/ContactSection";

export default function HomePage() {
  return (
    <PortfolioShell>
      <LightningIntro />
      <HeroSection portraitSlot={<SpiderPortraitTransform />} />
      <AboutSection />
      <ExperienceSection />
      <ProjectsSection />
      <SkillsSection />
      <AchievementsSection />
      <ResumeSection />
      <TerminalSection />
      <ContactSection />
    </PortfolioShell>
  );
}

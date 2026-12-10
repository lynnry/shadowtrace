import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/animations/Reveal";
import { InteractiveTerminal } from "@/components/terminal/InteractiveTerminal";

export function TerminalSection() {
  return (
    <section
      id="terminal"
      aria-label="Interactive Terminal"
      className="relative py-24 sm:py-28"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            command="./interactive-shell"
            title="Interactive Terminal"
            subtitle="Explore this portfolio through a simulated Kali-inspired prompt. Use Up/Down arrows for history, Tab for autocomplete, or click any shortcut."
            align="center"
          />
        </Reveal>

        <Reveal delay={0.08}>
          <InteractiveTerminal />
        </Reveal>
      </div>
    </section>
  );
}

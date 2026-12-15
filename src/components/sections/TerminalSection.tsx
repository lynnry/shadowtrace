import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/animations/Reveal";
import { TerminalWorkspace } from "@/components/terminal/TerminalWorkspace";

export function TerminalSection() {
  return (
    <section
      id="terminal"
      aria-label="Interactive Terminal and Security Lab"
      className="section-divider relative py-16 sm:py-20"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            index="07"
            command="./shell"
            title="Terminal &amp; Security Lab"
            align="center"
          />
        </Reveal>

        <Reveal delay={0.06}>
          <TerminalWorkspace />
        </Reveal>
      </div>
    </section>
  );
}

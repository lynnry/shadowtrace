import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/animations/Reveal";
import { TerminalWorkspace } from "@/components/terminal/TerminalWorkspace";

export function TerminalSection() {
  return (
    <section
      id="terminal"
      aria-label="Interactive Terminal and Security Lab"
      className="relative py-24 sm:py-28"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            index="07"
            command="./interactive-shell"
            title="Interactive Terminal &amp; Security Lab"
            subtitle="Explore this portfolio through a simulated Kali-inspired prompt, or switch to the client-side Web Crypto lab for SHA-256 hashing, encoding, and entropy checks."
            align="center"
          />
        </Reveal>

        <Reveal delay={0.08}>
          <TerminalWorkspace />
        </Reveal>
      </div>
    </section>
  );
}

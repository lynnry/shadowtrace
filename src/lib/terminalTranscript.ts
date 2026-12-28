export interface TranscriptLine {
  text: string;
  tone?: "default" | "accent" | "cyan" | "muted" | "error";
}

export interface TranscriptEntry {
  command?: string;
  lines: readonly TranscriptLine[];
}

export interface TranscriptOptions {
  handle?: string;
  title?: string;
  generatedAt?: Date | string;
}

/**
 * Serializes simulated shell entries into a deterministic plain-text transcript.
 * Inputs are already sanitized by the shell, and output stays local to the tab.
 */
export function formatTerminalTranscript(
  entries: readonly TranscriptEntry[],
  options: TranscriptOptions = {}
): string {
  const handle = options.handle ?? "aulia@kali";
  const title = options.title ?? "Shadowtrace shell transcript";
  const generatedAt = options.generatedAt ?? new Date();
  const timestamp =
    generatedAt instanceof Date ? generatedAt.toISOString() : generatedAt;

  const output: string[] = [
    `# ${title}`,
    `# Generated: ${timestamp}`,
    `# Handle: ${handle}`,
    "",
  ];

  for (const entry of entries) {
    if (entry.command) {
      output.push(`${handle} ~/portfolio $ ${entry.command}`);
    }
    for (const line of entry.lines) {
      output.push(line.text);
    }
    if (entry.command) {
      output.push("");
    }
  }

  return `${output.join("\n").trimEnd()}\n`;
}

export function buildTranscriptFilename(date: Date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  const stamp = [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
    "-",
    pad(date.getHours()),
    pad(date.getMinutes()),
  ].join("");
  return `shadowtrace-transcript-${stamp}.txt`;
}

"use client";

import { useEffect, useRef, useState } from "react";
import { Terminal as TerminalIcon } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { EXPERIENCES } from "@/data/experience";
import { PROJECTS } from "@/data/projects";
import { SKILL_CATEGORIES } from "@/data/skills";
import { CONTACT_EMAIL, CONTACT_LINKS } from "@/data/contact";
import { sanitizeTerminalInput } from "@/lib/security";

interface TerminalEntry {
  id: number;
  command?: string;
  lines: Array<{
    text: string;
    tone?: "default" | "accent" | "cyan" | "muted" | "error";
  }>;
}

const MAX_ENTRIES = 60;

const KNOWN_COMMANDS = [
  "help",
  "whoami",
  "neofetch",
  "about",
  "skills",
  "projects",
  "experience",
  "security",
  "replay",
  "contact",
  "clear",
] as const;

const WELCOME_ENTRY: TerminalEntry = {
  id: 0,
  lines: [
    {
      text: "Shadowtrace Interactive Shell v1.1 (simulated client-side terminal)",
      tone: "cyan",
    },
    {
      text: "Type 'help' for commands (also supports 'sha256 <text>' and 'base64 <text>').",
      tone: "muted",
    },
  ],
};

function encodeBase64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary);
}

async function computeSha256Hex(value: string): Promise<string | null> {
  if (typeof window === "undefined" || !window.crypto?.subtle) {
    return null;
  }
  const buf = await window.crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value)
  );
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function executeCommand(raw: string): Promise<TerminalEntry["lines"]> {
  const trimmed = raw.trim();
  const [head, ...rest] = trimmed.split(" ");
  const cmd = (head ?? "").toLowerCase();
  const arg = rest.join(" ").trim();

  if (cmd === "sha256") {
    if (!arg) {
      return [{ text: "usage: sha256 <text>", tone: "muted" }];
    }
    const hex = await computeSha256Hex(arg);
    if (!hex) {
      return [
        { text: "Web Crypto API requires HTTPS or localhost.", tone: "error" },
      ];
    }
    return [
      { text: `SHA-256("${arg}"):`, tone: "cyan" },
      { text: `  ${hex}`, tone: "default" },
    ];
  }

  if (cmd === "base64") {
    if (!arg) {
      return [{ text: "usage: base64 <text>", tone: "muted" }];
    }
    return [
      { text: `Base64("${arg}"):`, tone: "cyan" },
      { text: `  ${encodeBase64(arg)}`, tone: "default" },
    ];
  }

  switch (cmd) {
    case "help":
      return [
        { text: "Available commands:", tone: "cyan" },
        { text: "  whoami         — Display owner identity card", tone: "default" },
        { text: "  neofetch       — Kali-inspired portfolio system summary", tone: "default" },
        { text: "  about          — Education, interests, and philosophy", tone: "default" },
        { text: "  skills         — Categorized technical skills", tone: "default" },
        { text: "  projects       — Current and draft projects", tone: "default" },
        { text: "  experience     — Organizational & engineering roles", tone: "default" },
        { text: "  security       — Inspect active web security posture", tone: "default" },
        { text: "  sha256 <text>  — Compute SHA-256 hash via Web Crypto", tone: "default" },
        { text: "  base64 <text>  — Encode UTF-8 string to Base64", tone: "default" },
        { text: "  replay         — Replay the GSAP lightning intro", tone: "default" },
        { text: "  contact        — How to reach Aulia Rahmania Falah", tone: "default" },
        { text: "  clear          — Clear terminal output", tone: "default" },
      ];

    case "neofetch":
      return [
        { text: "   /\\     aulia@kali", tone: "cyan" },
        { text: "  /  \\    ----------", tone: "cyan" },
        { text: " / <> \\   OS       : Shadowtrace Web (Kali-inspired)", tone: "accent" },
        { text: "/______\\  Host     : Next.js 16 + TypeScript + Tailwind v4", tone: "default" },
        { text: "          User     : Aulia Rahmania Falah", tone: "default" },
        { text: "          Campus   : ITERA — Informatics Engineering", tone: "default" },
        { text: "          Security : Strict CSP + HSTS + RFC 9116", tone: "default" },
      ];

    case "replay":
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("shadowtrace:replay-intro"));
      }
      return [
        { text: "Triggering lightning intro sequence...", tone: "cyan" },
      ];

    case "whoami":
      return PROFILE.terminalCard.map((row) => ({
        text: `${row.label.padEnd(13, " ")}: ${row.value}`,
        tone: row.label === "Name" ? "cyan" : "default",
      }));

    case "about":
      return [
        {
          text: `${PROFILE.name} — ${PROFILE.education.program}, ${PROFILE.education.institution}`,
          tone: "cyan",
        },
        { text: `Interests: ${PROFILE.interests.join(", ")}`, tone: "accent" },
        { text: PROFILE.philosophy, tone: "default" },
      ];

    case "skills":
      return SKILL_CATEGORIES.map((cat) => ({
        text: `[${cat.title}] ${cat.skills
          .map((s) => `${s.name} (${s.level})`)
          .join(", ")}`,
        tone: "default",
      }));

    case "projects":
      return PROJECTS.map((p) => ({
        text: `• ${p.name} [${p.status}] — ${p.tagline}`,
        tone: p.status === "In Progress" ? "cyan" : "default",
      }));

    case "experience":
      return EXPERIENCES.map((exp) => ({
        text: `• ${exp.position} @ ${exp.organization} (${exp.category})`,
        tone: "default",
      }));

    case "security":
      return [
        { text: "Active Web Application Security Controls:", tone: "cyan" },
        { text: "  [+] CSP             : Strict default-src 'self', frame-ancestors 'none', object-src 'none'", tone: "default" },
        { text: "  [+] Transport/Frame : HSTS (2y preload), X-Frame-Options: DENY, nosniff", tone: "default" },
        { text: "  [+] Isolation       : COOP: same-origin, CORP: same-origin, Permissions-Policy locked", tone: "default" },
        { text: "  [+] Fingerprinting  : X-Powered-By header disabled", tone: "default" },
        { text: "  [+] Input/URL Guard : HTTPS/mailto allowlist, sandboxed PDF iframes, terminal sanitizer", tone: "default" },
        { text: "  [+] Privacy & Policy: EXIF-stripped portrait media, RFC 9116 /.well-known/security.txt", tone: "accent" },
      ];

    case "contact":
      return [
        {
          text: `Email    : ${CONTACT_EMAIL.address}${CONTACT_EMAIL.isPlaceholder ? " (placeholder)" : ""}`,
          tone: "cyan",
        },
        ...CONTACT_LINKS.map((link) => ({
          text: `${link.label.padEnd(9, " ")}: ${link.href ?? link.value}`,
          tone: "default" as const,
        })),
      ];

    default:
      return [
        {
          text: `zsh: command not found: ${raw.trim()}`,
          tone: "error",
        },
        {
          text: "Type 'help' to see supported commands.",
          tone: "muted",
        },
      ];
  }
}

export function InteractiveTerminal() {
  const [entries, setEntries] = useState<TerminalEntry[]>([WELCOME_ENTRY]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const nextIdRef = useRef(1);
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = outputRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [entries]);

  const runCommand = async (rawCommand: string) => {
    const clean = sanitizeTerminalInput(rawCommand);
    if (!clean) return;

    setHistory((prev) => [clean, ...prev.slice(0, 29)]);
    setHistoryIndex(-1);

    if (clean.toLowerCase() === "clear") {
      setEntries([WELCOME_ENTRY]);
      setInput("");
      return;
    }

    setInput("");
    const lines = await executeCommand(clean);
    const id = nextIdRef.current++;
    setEntries((prev) => [...prev.slice(-(MAX_ENTRIES - 1)), { id, command: clean, lines }]);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    runCommand(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIndex = Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(nextIndex);
      setInput(history[nextIndex] ?? "");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setInput("");
      } else {
        const nextIndex = historyIndex - 1;
        setHistoryIndex(nextIndex);
        setInput(history[nextIndex] ?? "");
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const partial = input.trim().toLowerCase();
      if (!partial) return;
      const match = KNOWN_COMMANDS.find((c) => c.startsWith(partial));
      if (match) setInput(match);
    }
  };

  const toneClass = (tone: TerminalEntry["lines"][number]["tone"]) => {
    switch (tone) {
      case "cyan":
        return "text-cyan-300";
      case "accent":
        return "text-[#60A5FA]";
      case "muted":
        return "text-slate-500";
      case "error":
        return "text-rose-400";
      default:
        return "text-slate-200";
    }
  };

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className="cyber-card overflow-hidden rounded-2xl cursor-text"
    >
      {/* Window Header */}
      <div className="flex items-center justify-between border-b border-sky-400/15 bg-[#070C18] px-4 py-3">
        <div className="flex items-center gap-2" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
        </div>
        <div className="inline-flex items-center gap-2 font-mono text-xs text-slate-400">
          <TerminalIcon className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
          <span>{PROFILE.handle}:~/portfolio — zsh</span>
        </div>
        <span className="font-mono text-[10px] text-slate-500 hidden sm:inline">
          simulated
        </span>
      </div>

      {/* Quick Command Chips */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-800/80 bg-[#05070D]/80 px-4 py-2.5">
        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500 mr-1">
          Quick run:
        </span>
        {KNOWN_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              runCommand(cmd);
            }}
            className="rounded border border-sky-400/20 bg-[#0D1526] px-2 py-0.5 font-mono text-[11px] text-cyan-300 hover:border-[#367BF0]/60 hover:bg-[#111D35] transition-colors"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Terminal Output */}
      <div
        ref={outputRef}
        aria-live="polite"
        className="h-80 overflow-y-auto bg-[#05070D]/90 p-5 font-mono text-xs sm:text-sm space-y-4"
      >
        {entries.map((entry) => (
          <div key={entry.id} className="space-y-1.5">
            {entry.command && (
              <p className="text-slate-300">
                <span className="text-[#367BF0]">┌──(</span>
                <span className="text-cyan-300">{PROFILE.handle}</span>
                <span className="text-[#367BF0]">)-[</span>
                <span className="text-slate-200">~/portfolio</span>
                <span className="text-[#367BF0]">]</span>
                <br />
                <span className="text-[#367BF0]">└─$</span>{" "}
                <span className="text-slate-100">{entry.command}</span>
              </p>
            )}
            <div className="space-y-1 pl-2 border-l border-slate-800/90">
              {entry.lines.map((line, i) => (
                <p
                  key={i}
                  className={`${toneClass(line.tone)} whitespace-pre-wrap break-words leading-relaxed`}
                >
                  {line.text}
                </p>
              ))}
            </div>
          </div>
        ))}

        {/* Active Prompt Input */}
        <form onSubmit={handleSubmit} className="pt-1">
          <div className="text-slate-300">
            <span className="text-[#367BF0]">┌──(</span>
            <span className="text-cyan-300">{PROFILE.handle}</span>
            <span className="text-[#367BF0]">)-[</span>
            <span className="text-slate-200">~/portfolio</span>
            <span className="text-[#367BF0]">]</span>
          </div>
          <div className="mt-1 flex items-center gap-2">
            <label htmlFor="portfolio-terminal-input" className="text-[#367BF0] shrink-0">
              └─$
            </label>
            <div className="relative flex-1 flex items-center">
              <input
                ref={inputRef}
                id="portfolio-terminal-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                autoComplete="off"
                spellCheck={false}
                maxLength={120}
                placeholder="Type a command (e.g., whoami, skills, security, help)..."
                aria-label="Interactive portfolio terminal command input"
                className="w-full bg-transparent text-slate-100 placeholder:text-slate-600 focus:outline-none"
              />
              {!input && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 h-4 w-2 bg-cyan-400/80 animate-terminal-blink"
                />
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

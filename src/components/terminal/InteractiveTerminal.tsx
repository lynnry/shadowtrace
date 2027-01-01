"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Terminal as TerminalIcon } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { EXPERIENCES } from "@/data/experience";
import { PROJECTS } from "@/data/projects";
import { SKILL_CATEGORIES } from "@/data/skills";
import { ACHIEVEMENTS } from "@/data/achievements";
import { CONTACT_EMAIL, CONTACT_LINKS } from "@/data/contact";
import {
  computeDigestHex,
  computeHmacHex,
  decodeBase64Utf8,
  encodeBase64Utf8,
  generateHexToken,
  generateUuidV4,
  hasWebCrypto,
} from "@/lib/crypto";
import {
  decodeBase32Utf8,
  encodeBase32Utf8,
} from "@/lib/base32";
import { decodeHexUtf8, encodeHexUtf8 } from "@/lib/hex";
import { describeJsonResult, formatJson } from "@/lib/jsonFormat";
import { generateTotp } from "@/lib/totp";
import { sanitizeTerminalInput } from "@/lib/security";
import {
  buildTranscriptFilename,
  formatTerminalTranscript,
} from "@/lib/terminalTranscript";
import {
  VIRTUAL_FILES,
  VIRTUAL_TREE_LINES,
  countVirtualFile,
  detectVirtualFileType,
  findVirtualFiles,
  getVirtualWorkspaceTotals,
  headVirtualFile,
  readVirtualFile,
  searchVirtualLines,
  statVirtualFile,
  tailVirtualFile,
} from "@/lib/virtualFs";

interface TerminalEntry {
  id: number;
  command?: string;
  lines: Array<{
    text: string;
    tone?: "default" | "accent" | "cyan" | "muted" | "error";
  }>;
}

interface TabCycleState {
  prefix: string;
  index: number;
  matches: string[];
  suggestion: string;
}

const MAX_ENTRIES = 60;

const KNOWN_COMMANDS = [
  "help",
  "whoami",
  "neofetch",
  "about",
  "ls",
  "cat",
  "tree",
  "grep",
  "find",
  "head",
  "tail",
  "wc",
  "stat",
  "file",
  "du",
  "skills",
  "projects",
  "experience",
  "certs",
  "security",
  "sha256",
  "sha512",
  "base64",
  "base32",
  "hex",
  "json",
  "uuid",
  "token",
  "hmac",
  "totp",
  "date",
  "echo",
  "history",
  "replay",
  "contact",
  "clear",
] as const;

const QUICK_COMMANDS = [
  "whoami",
  "projects",
  "skills",
  "security",
  "clear",
] as const;

const WELCOME_ENTRY: TerminalEntry = {
  id: 0,
  lines: [
    {
      text: "shadowtrace shell — simulated local environment",
      tone: "cyan",
    },
    {
      text: "Type 'help' for commands, 'ls' for virtual files, or 'sha256 <text>'.",
      tone: "muted",
    },
  ],
};

async function executeCommand(
  raw: string,
  history: string[] = []
): Promise<TerminalEntry["lines"]> {
  const trimmed = raw.trim();
  const [head, ...rest] = trimmed.split(" ");
  const cmd = (head ?? "").toLowerCase();
  const arg = rest.join(" ").trim();

  if (cmd === "sha256" || cmd === "sha512") {
    const algorithm = cmd === "sha512" ? "SHA-512" : "SHA-256";
    const label = cmd === "sha512" ? "SHA-512" : "SHA-256";
    if (!arg) {
      return [{ text: `usage: ${cmd} <text>`, tone: "muted" }];
    }
    if (!hasWebCrypto()) {
      return [
        { text: "Web Crypto API requires HTTPS or localhost.", tone: "error" },
      ];
    }
    try {
      const hex = await computeDigestHex(arg, algorithm);
      return [
        { text: `${label}("${arg}"):`, tone: "cyan" },
        { text: `  ${hex}`, tone: "default" },
      ];
    } catch {
      return [
        {
          text: `Unable to compute ${label} in this browser context.`,
          tone: "error",
        },
      ];
    }
  }

  if (cmd === "base64") {
    if (!arg) {
      return [{ text: "usage: base64 [-d] <text>", tone: "muted" }];
    }

    const decodeRequested = /^(?:-d|--decode)(?:\s|$)/i.test(arg);
    const payload = decodeRequested
      ? arg.replace(/^(?:-d|--decode)\s*/i, "")
      : arg;

    if (!payload) {
      return [{ text: "usage: base64 [-d] <text>", tone: "muted" }];
    }

    if (decodeRequested) {
      try {
        return [
          { text: `Base64-decode("${payload}"):`, tone: "cyan" },
          { text: `  ${decodeBase64Utf8(payload)}`, tone: "default" },
        ];
      } catch {
        return [{ text: "Invalid Base64 input.", tone: "error" }];
      }
    }

    return [
      { text: `Base64("${payload}"):`, tone: "cyan" },
      { text: `  ${encodeBase64Utf8(payload)}`, tone: "default" },
    ];
  }

  if (cmd === "base32") {
    if (!arg) {
      return [{ text: "usage: base32 [-d] <text>", tone: "muted" }];
    }

    const decodeRequested = /^(?:-d|--decode)(?:\s|$)/i.test(arg);
    const payload = decodeRequested
      ? arg.replace(/^(?:-d|--decode)\s*/i, "")
      : arg;

    if (!payload) {
      return [{ text: "usage: base32 [-d] <text>", tone: "muted" }];
    }

    if (decodeRequested) {
      try {
        return [
          { text: `Base32-decode("${payload}"):`, tone: "cyan" },
          { text: `  ${decodeBase32Utf8(payload)}`, tone: "default" },
        ];
      } catch {
        return [{ text: "Invalid Base32 input.", tone: "error" }];
      }
    }

    return [
      { text: `Base32("${payload}"):`, tone: "cyan" },
      { text: `  ${encodeBase32Utf8(payload)}`, tone: "default" },
    ];
  }

  if (cmd === "hex") {
    if (!arg) {
      return [{ text: "usage: hex [-d] <text>", tone: "muted" }];
    }

    const decodeRequested = /^(?:-d|--decode)(?:\s|$)/i.test(arg);
    const payload = decodeRequested
      ? arg.replace(/^(?:-d|--decode)\s*/i, "")
      : arg;

    if (!payload) {
      return [{ text: "usage: hex [-d] <text>", tone: "muted" }];
    }

    if (decodeRequested) {
      try {
        return [
          { text: `Hex-decode("${payload}"):`, tone: "cyan" },
          { text: `  ${decodeHexUtf8(payload)}`, tone: "default" },
        ];
      } catch {
        return [{ text: "Invalid hex input.", tone: "error" }];
      }
    }

    return [
      { text: `Hex("${payload}"):`, tone: "cyan" },
      { text: `  ${encodeHexUtf8(payload)}`, tone: "default" },
    ];
  }

  if (cmd === "json") {
    if (!arg) {
      return [{ text: "usage: json [--min] <json>", tone: "muted" }];
    }

    const minifyRequested = /^(?:--min|-m)(?:\s|$)/i.test(arg);
    const payload = minifyRequested
      ? arg.replace(/^(?:--min|-m)\s*/i, "")
      : arg;

    if (!payload) {
      return [{ text: "usage: json [--min] <json>", tone: "muted" }];
    }

    try {
      const result = formatJson(payload, minifyRequested ? "minify" : "pretty");
      return [
        {
          text: `JSON (${describeJsonResult(result)} · ${result.mode}):`,
          tone: "cyan",
        },
        ...result.output
          .split("\n")
          .map((line) => ({ text: `  ${line}`, tone: "default" as const })),
      ];
    } catch (error) {
      return [
        {
          text: `json: ${error instanceof Error ? error.message : "Invalid JSON input."}`,
          tone: "error",
        },
      ];
    }
  }

  if (cmd === "uuid") {
    try {
      return [{ text: generateUuidV4(), tone: "default" }];
    } catch {
      return [
        {
          text: "Secure random source unavailable in this browser.",
          tone: "error",
        },
      ];
    }
  }

  if (cmd === "token") {
    let bytes = 24;
    if (arg) {
      if (!/^\d+$/.test(arg)) {
        return [{ text: "usage: token [bytes] (8-64)", tone: "muted" }];
      }
      bytes = Number.parseInt(arg, 10);
      if (bytes < 8 || bytes > 64) {
        return [
          {
            text: "token: byte length must be between 8 and 64.",
            tone: "error",
          },
        ];
      }
    }

    try {
      const token = generateHexToken(bytes);
      return [
        { text: `token (${bytes} bytes / ${bytes * 8} bits):`, tone: "cyan" },
        { text: `  ${token}`, tone: "default" },
      ];
    } catch {
      return [
        {
          text: "Secure random source unavailable in this browser.",
          tone: "error",
        },
      ];
    }
  }

  if (cmd === "hmac") {
    const splitIndex = arg.search(/\s/);
    if (splitIndex <= 0) {
      return [{ text: "usage: hmac <secret> <message>", tone: "muted" }];
    }
    const secret = arg.slice(0, splitIndex);
    const message = arg.slice(splitIndex + 1).trim();
    if (!message) {
      return [{ text: "usage: hmac <secret> <message>", tone: "muted" }];
    }
    if (!hasWebCrypto()) {
      return [
        { text: "Web Crypto API requires HTTPS or localhost.", tone: "error" },
      ];
    }
    try {
      const hex = await computeHmacHex(message, secret, "SHA-256");
      return [
        { text: `HMAC-SHA256("${message}"):`, tone: "cyan" },
        { text: `  ${hex}`, tone: "default" },
        {
          text: "  demo only — secret would normally enter shell history.",
          tone: "muted",
        },
      ];
    } catch {
      return [
        {
          text: "Unable to compute HMAC-SHA256 in this browser context.",
          tone: "error",
        },
      ];
    }
  }

  if (cmd === "totp") {
    const [secret = "", digitsArg, ...extra] = arg
      .split(/\s+/)
      .filter(Boolean);
    if (!secret || extra.length > 0) {
      return [{ text: "usage: totp <base32-secret> [6|8]", tone: "muted" }];
    }
    if (digitsArg !== undefined && digitsArg !== "6" && digitsArg !== "8") {
      return [
        { text: "totp: digits must be 6 or 8.", tone: "error" },
      ];
    }
    if (!hasWebCrypto()) {
      return [
        { text: "Web Crypto API requires HTTPS or localhost.", tone: "error" },
      ];
    }
    try {
      const result = await generateTotp(secret, {
        digits: digitsArg === "8" ? 8 : 6,
      });
      const grouped =
        result.code.length === 6
          ? `${result.code.slice(0, 3)} ${result.code.slice(3)}`
          : `${result.code.slice(0, 4)} ${result.code.slice(4)}`;
      return [
        {
          text: `TOTP (${result.algorithm} · ${result.digits} digits · ${result.period}s):`,
          tone: "cyan",
        },
        { text: `  ${grouped}`, tone: "default" },
        {
          text: `  resets in ${result.remainingSeconds}s · computed locally`,
          tone: "muted",
        },
      ];
    } catch (error) {
      return [
        {
          text: `totp: ${error instanceof Error ? error.message : "Unable to generate TOTP code."}`,
          tone: "error",
        },
      ];
    }
  }

  if (cmd === "cat") {
    if (!arg) {
      return [{ text: "usage: cat <file>", tone: "muted" }];
    }
    const file = readVirtualFile(arg);
    if (!file) {
      return [
        { text: `cat: ${arg}: No such file`, tone: "error" },
        { text: "Try 'ls' to list virtual files.", tone: "muted" },
      ];
    }
    return file.lines;
  }

  if (cmd === "grep") {
    const [pattern = "", ...fileParts] = arg.split(/\s+/).filter(Boolean);
    const fileArg = fileParts.join(" ");
    if (!pattern || !fileArg) {
      return [{ text: "usage: grep <pattern> <file>", tone: "muted" }];
    }
    const file = readVirtualFile(fileArg);
    if (!file) {
      return [
        { text: `grep: ${fileArg}: No such file`, tone: "error" },
        { text: "Try 'ls' to list virtual files.", tone: "muted" },
      ];
    }
    const matches = searchVirtualLines(file, pattern);
    if (matches.length === 0) {
      return [
        {
          text: `grep: no matches for "${pattern}" in ${file.path}`,
          tone: "muted",
        },
      ];
    }
    return [
      {
        text: `grep "${pattern}" ${file.path} (${matches.length} match${matches.length === 1 ? "" : "es"}):`,
        tone: "cyan",
      },
      ...matches.map((match) => ({
        text: `${String(match.lineNumber).padStart(3, " ")}: ${match.line.text}`,
        tone: match.line.tone ?? "default",
      })),
    ];
  }

  if (cmd === "find") {
    if (!arg) {
      return [{ text: "usage: find <pattern>", tone: "muted" }];
    }
    const results = findVirtualFiles(arg);
    if (results.length === 0) {
      return [
        {
          text: `find: no matches for "${arg}" in virtual workspace`,
          tone: "muted",
        },
      ];
    }
    return [
      {
        text: `find "${arg}" (${results.length} file${results.length === 1 ? "" : "s"}):`,
        tone: "cyan",
      },
      ...results.flatMap((result) => [
        {
          text: `  ${result.path} (${result.matches.length === 0 ? "filename match" : `${result.matches.length} line${result.matches.length === 1 ? "" : "s"}`})`,
          tone: "accent" as const,
        },
        ...result.matches.slice(0, 3).map((match) => ({
          text: `    ${String(match.lineNumber).padStart(3, " ")}: ${match.line.text}`,
          tone: match.line.tone ?? ("default" as const),
        })),
        ...(result.matches.length > 3
          ? [
              {
                text: `    ... ${result.matches.length - 3} more line${result.matches.length - 3 === 1 ? "" : "s"}`,
                tone: "muted" as const,
              },
            ]
          : []),
      ]),
    ];
  }

  if (cmd === "head") {
    const [fileArg = "", linesArg, ...extra] = arg
      .split(/\s+/)
      .filter(Boolean);
    if (!fileArg || extra.length > 0) {
      return [{ text: "usage: head <file> [lines] (1-40)", tone: "muted" }];
    }
    let lineCount = 10;
    if (linesArg !== undefined) {
      if (!/^\d+$/.test(linesArg)) {
        return [{ text: "usage: head <file> [lines] (1-40)", tone: "muted" }];
      }
      lineCount = Number.parseInt(linesArg, 10);
      if (lineCount < 1 || lineCount > 40) {
        return [
          {
            text: "head: line count must be between 1 and 40.",
            tone: "error",
          },
        ];
      }
    }
    const file = readVirtualFile(fileArg);
    if (!file) {
      return [
        { text: `head: ${fileArg}: No such file`, tone: "error" },
        { text: "Try 'ls' to list virtual files.", tone: "muted" },
      ];
    }
    const lines = headVirtualFile(file, lineCount);
    const hiddenCount = file.lines.length - lines.length;
    return [
      { text: `==> ${file.path} <==`, tone: "cyan" },
      ...lines.map((line) => ({
        text: line.text,
        tone: line.tone ?? "default",
      })),
      ...(hiddenCount > 0
        ? [
            {
              text: `... ${hiddenCount} more line${hiddenCount === 1 ? "" : "s"} (use cat to read all)`,
              tone: "muted" as const,
            },
          ]
        : []),
    ];
  }

  if (cmd === "tail") {
    const [fileArg = "", linesArg, ...extra] = arg
      .split(/\s+/)
      .filter(Boolean);
    if (!fileArg || extra.length > 0) {
      return [{ text: "usage: tail <file> [lines] (1-40)", tone: "muted" }];
    }
    let lineCount = 10;
    if (linesArg !== undefined) {
      if (!/^\d+$/.test(linesArg)) {
        return [{ text: "usage: tail <file> [lines] (1-40)", tone: "muted" }];
      }
      lineCount = Number.parseInt(linesArg, 10);
      if (lineCount < 1 || lineCount > 40) {
        return [
          {
            text: "tail: line count must be between 1 and 40.",
            tone: "error",
          },
        ];
      }
    }
    const file = readVirtualFile(fileArg);
    if (!file) {
      return [
        { text: `tail: ${fileArg}: No such file`, tone: "error" },
        { text: "Try 'ls' to list virtual files.", tone: "muted" },
      ];
    }
    const lines = tailVirtualFile(file, lineCount);
    const hiddenCount = file.lines.length - lines.length;
    return [
      { text: `==> ${file.path} (tail) <==`, tone: "cyan" },
      ...lines.map((line) => ({
        text: line.text,
        tone: line.tone ?? "default",
      })),
      ...(hiddenCount > 0
        ? [
            {
              text: `... ${hiddenCount} earlier line${hiddenCount === 1 ? "" : "s"} (use cat to read all)`,
              tone: "muted" as const,
            },
          ]
        : []),
    ];
  }

  if (cmd === "wc") {
    if (!arg) {
      return [{ text: "usage: wc <file>", tone: "muted" }];
    }
    const file = readVirtualFile(arg);
    if (!file) {
      return [
        { text: `wc: ${arg}: No such file`, tone: "error" },
        { text: "Try 'ls' to list virtual files.", tone: "muted" },
      ];
    }
    const counts = countVirtualFile(file);
    return [
      {
        text: `${String(counts.lines).padStart(6, " ")} ${String(counts.words).padStart(6, " ")} ${String(counts.characters).padStart(7, " ")} ${file.path}`,
        tone: "default",
      },
    ];
  }

  if (cmd === "stat") {
    if (!arg) {
      return [{ text: "usage: stat <file>", tone: "muted" }];
    }
    const file = readVirtualFile(arg);
    if (!file) {
      return [
        { text: `stat: ${arg}: No such file`, tone: "error" },
        { text: "Try 'ls' to list virtual files.", tone: "muted" },
      ];
    }
    const stats = statVirtualFile(file);
    return [
      { text: `  File: ${stats.path}`, tone: "cyan" },
      { text: `  Summary: ${stats.summary}`, tone: "default" },
      { text: `  Size: ${stats.bytes} bytes · ${stats.characters} chars`, tone: "default" },
      { text: `  Lines: ${stats.lines} · Words: ${stats.words}`, tone: "default" },
    ];
  }

  if (cmd === "file") {
    if (!arg) {
      return [{ text: "usage: file <file>", tone: "muted" }];
    }
    const file = readVirtualFile(arg);
    if (!file) {
      return [
        { text: `file: ${arg}: No such file`, tone: "error" },
        { text: "Try 'ls' to list virtual files.", tone: "muted" },
      ];
    }
    const info = detectVirtualFileType(file.path);
    return [
      {
        text: `${file.path}: ${info.label} (${info.mimeType})`,
        tone: "default",
      },
      { text: `  ${file.summary}`, tone: "muted" },
    ];
  }

  if (cmd === "du") {
    if (arg) {
      const file = readVirtualFile(arg);
      if (!file) {
        return [
          { text: `du: ${arg}: No such file`, tone: "error" },
          { text: "Try 'ls' to list virtual files.", tone: "muted" },
        ];
      }
      const stats = statVirtualFile(file);
      return [
        {
          text: `${String(stats.bytes).padStart(6, " ")}  ${stats.path}`,
          tone: "default",
        },
      ];
    }
    const totals = getVirtualWorkspaceTotals();
    return [
      {
        text: `${String(totals.bytes).padStart(6, " ")}  total (${totals.files} files)`,
        tone: "cyan",
      },
      {
        text: `  ${totals.lines} lines · ${totals.words} words across virtual workspace`,
        tone: "muted",
      },
    ];
  }

  if (cmd === "sudo") {
    return [
      {
        text: "aulia is not in the sudoers file. This incident will be reported.",
        tone: "error",
      },
      {
        text: "Nice try — this portfolio shell is simulated and read-only.",
        tone: "muted",
      },
    ];
  }

  if (cmd === "rm") {
    return [
      {
        text: "rm: operation denied — shadowtrace is a static, read-only environment.",
        tone: "error",
      },
    ];
  }

  switch (cmd) {
    case "help":
      return [
        { text: "Available commands:", tone: "cyan" },
        { text: "  whoami         — Display owner identity card", tone: "default" },
        { text: "  neofetch       — Kali-inspired portfolio system summary", tone: "default" },
        { text: "  about          — Education, interests, and philosophy", tone: "default" },
        { text: "  ls             — List virtual portfolio files", tone: "default" },
        { text: "  cat <file>     — Print a virtual portfolio file", tone: "default" },
        { text: "  tree           — Show the virtual workspace tree", tone: "default" },
        { text: "  grep <pattern> <file> — Search a virtual file (case-insensitive)", tone: "default" },
        { text: "  find <pattern> — Search all virtual files and filenames", tone: "default" },
        { text: "  head <file> [lines] — Show the first lines (default 10, max 40)", tone: "default" },
        { text: "  tail <file> [lines] — Show the last lines (default 10, max 40)", tone: "default" },
        { text: "  wc <file>      — Count lines, words, and characters", tone: "default" },
        { text: "  stat <file>    — Show virtual file size and metadata", tone: "default" },
        { text: "  file <file>    — Identify a virtual file's text/MIME type", tone: "default" },
        { text: "  du [file]      — Show disk usage for a file or the workspace", tone: "default" },
        { text: "  skills         — Categorized technical skills", tone: "default" },
        { text: "  projects       — Current and draft projects", tone: "default" },
        { text: "  experience     — Organizational & engineering roles", tone: "default" },
        { text: "  certs          — List credential vault records", tone: "default" },
        { text: "  security       — Inspect active web security posture", tone: "default" },
        { text: "  sha256 <text>  — Compute SHA-256 hash via Web Crypto", tone: "default" },
        { text: "  sha512 <text>  — Compute SHA-512 hash via Web Crypto", tone: "default" },
        { text: "  base64 [-d] <text> — Encode or decode UTF-8/Base64", tone: "default" },
        { text: "  base32 [-d] <text> — Encode or decode UTF-8/Base32", tone: "default" },
        { text: "  hex [-d] <text> — Encode or decode UTF-8/hex bytes", tone: "default" },
        { text: "  json [--min] <json> — Validate and pretty-print or minify JSON", tone: "default" },
        { text: "  uuid           — Generate a random RFC 9562 UUID v4", tone: "default" },
        { text: "  token [bytes]  — Generate a random hex token (8-64 bytes)", tone: "default" },
        { text: "  hmac <secret> <message> — Compute demo HMAC-SHA256", tone: "default" },
        { text: "  totp <secret> [6|8] — Generate a local RFC 6238 TOTP code", tone: "default" },
        { text: "  date           — Show the current local date and time", tone: "default" },
        { text: "  echo <text>    — Print text back to stdout", tone: "default" },
        { text: "  history        — Show recent command history", tone: "default" },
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

    case "ls":
      return VIRTUAL_FILES.map((file) => ({
        text: `${file.path.padEnd(16, " ")} ${file.summary}`,
        tone: "default",
      }));

    case "tree":
      return VIRTUAL_TREE_LINES.map((line, index) => ({
        text: line,
        tone: index === 0 ? "cyan" : "default",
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

    case "certs":
      return [
        { text: "Credential vault records:", tone: "cyan" },
        ...ACHIEVEMENTS.map((cert) => ({
          text: `• [${cert.category}] ${cert.title} — ${cert.issuer} (${cert.date})`,
          tone: "default" as const,
        })),
      ];

    case "date":
      return [{ text: new Date().toString(), tone: "default" }];

    case "echo":
      return [{ text: arg || " ", tone: "default" }];

    case "history": {
      if (history.length === 0) {
        return [{ text: "No commands in history yet.", tone: "muted" }];
      }
      const recent = history.slice(0, 10).reverse();
      const offset = history.length - recent.length + 1;
      return [
        { text: "Recent command history:", tone: "cyan" },
        ...recent.map((entry, index) => ({
          text: `  ${String(offset + index).padStart(3, " ")}  ${entry}`,
          tone: "default" as const,
        })),
      ];
    }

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
  const tabCycleRef = useRef<TabCycleState | null>(null);

  useEffect(() => {
    const el = outputRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [entries]);

  const runCommand = async (rawCommand: string) => {
    const clean = sanitizeTerminalInput(rawCommand);
    if (!clean) return;

    tabCycleRef.current = null;
    const nextHistory = [clean, ...history.slice(0, 29)];
    setHistory(nextHistory);
    setHistoryIndex(-1);

    if (clean.toLowerCase() === "clear") {
      setEntries([WELCOME_ENTRY]);
      setInput("");
      return;
    }

    setInput("");
    const lines = await executeCommand(clean, nextHistory);
    const id = nextIdRef.current++;
    setEntries((prev) => [...prev.slice(-(MAX_ENTRIES - 1)), { id, command: clean, lines }]);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    runCommand(input);
  };

  const hasTranscript = entries.some((entry) => Boolean(entry.command));

  const handleExportTranscript = () => {
    if (!hasTranscript) return;
    const content = formatTerminalTranscript(entries, {
      handle: PROFILE.handle,
      generatedAt: new Date(),
    });
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = buildTranscriptFilename();
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      tabCycleRef.current = null;
      if (history.length === 0) return;
      const nextIndex = Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(nextIndex);
      setInput(history[nextIndex] ?? "");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      tabCycleRef.current = null;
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

      const cycle = tabCycleRef.current;
      const continuing =
        cycle !== null &&
        cycle.matches.length > 0 &&
        (partial === cycle.prefix || partial === cycle.suggestion);
      const matches: string[] = continuing
        ? cycle.matches
        : KNOWN_COMMANDS.filter((command) => command.startsWith(partial));

      if (matches.length === 0) {
        tabCycleRef.current = null;
        return;
      }

      const nextIndex = continuing ? (cycle.index + 1) % matches.length : 0;
      const suggestion = matches[nextIndex] ?? matches[0];
      tabCycleRef.current = {
        prefix: continuing ? cycle.prefix : partial,
        index: nextIndex,
        matches,
        suggestion,
      };
      setInput(suggestion);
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
      className="cyber-card overflow-hidden rounded-xl cursor-text"
    >
      {/* Clean Kali Window Header */}
      <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#080C16] px-4 py-2.5">
        <div className="inline-flex items-center gap-2 font-mono text-xs text-slate-300">
          <TerminalIcon className="h-3.5 w-3.5 text-[#367BF0]" aria-hidden="true" />
          <span>{PROFILE.handle}:~/portfolio</span>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleExportTranscript();
            }}
            disabled={!hasTranscript}
            aria-label="Download terminal session transcript"
            title={
              hasTranscript
                ? "Download session transcript (.txt)"
                : "Run a command to enable transcript export"
            }
            className="inline-flex items-center gap-1 rounded border border-white/10 bg-[#05070D] px-2 py-1 font-mono text-[10px] text-slate-400 transition-colors hover:border-white/25 hover:text-slate-100 disabled:opacity-40 disabled:hover:border-white/10"
          >
            <Download className="h-3 w-3" aria-hidden="true" />
            <span className="hidden sm:inline">export</span>
          </button>
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            zsh · local
          </span>
        </div>
      </div>

      {/* Essential Quick Commands */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-white/[0.06] bg-[#05070D] px-4 py-2">
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              runCommand(cmd);
            }}
            className="rounded border border-white/[0.08] bg-[#080C16] px-2 py-0.5 font-mono text-[11px] text-slate-300 hover:border-[#367BF0]/60 hover:text-white transition-colors"
          >
            {cmd}
          </button>
        ))}
        <span className="ml-auto hidden sm:inline font-mono text-[10px] text-slate-600">
          type &apos;help&apos; for all commands
        </span>
      </div>

      {/* Terminal Output */}
      <div
        ref={outputRef}
        aria-live="polite"
        className="h-80 overflow-y-auto bg-[#05070D] p-5 font-mono text-xs sm:text-sm space-y-4"
      >
        {entries.map((entry) => (
          <div key={entry.id} className="space-y-1.5">
            {entry.command && (
              <p className="text-slate-300">
                <span className="text-slate-500">{PROFILE.handle}</span>{" "}
                <span className="text-[#367BF0]">$</span>{" "}
                <span className="text-slate-100">{entry.command}</span>
              </p>
            )}
            <div className="space-y-1 pl-3 border-l border-white/[0.08]">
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
        <form onSubmit={handleSubmit} className="pt-1 flex items-center gap-2">
          <label
            htmlFor="portfolio-terminal-input"
            className="shrink-0 text-slate-500"
          >
            {PROFILE.handle} <span className="text-[#367BF0]">$</span>
          </label>
          <div className="relative flex-1 flex items-center">
            <input
              ref={inputRef}
              id="portfolio-terminal-input"
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                tabCycleRef.current = null;
              }}
              onKeyDown={handleKeyDown}
              autoComplete="off"
              spellCheck={false}
              maxLength={120}
              placeholder="help, whoami, skills, projects..."
              aria-label="Interactive portfolio terminal command input"
              className="w-full bg-transparent text-slate-100 placeholder:text-slate-600 focus:outline-none"
            />
            {!input && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-0 h-4 w-1.5 bg-[#367BF0] animate-terminal-blink"
              />
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

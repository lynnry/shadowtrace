import { ACHIEVEMENTS } from "../data/achievements";
import { CONTACT_EMAIL, CONTACT_LINKS } from "../data/contact";
import { EXPERIENCES } from "../data/experience";
import { PROFILE } from "../data/profile";
import { PROJECTS } from "../data/projects";
import { SKILL_CATEGORIES } from "../data/skills";

export type VirtualFileTone = "default" | "accent" | "cyan" | "muted";

export interface VirtualFileLine {
  text: string;
  tone?: VirtualFileTone;
}

export interface VirtualFile {
  path: string;
  summary: string;
  lines: VirtualFileLine[];
}

/**
 * Read-only files exposed by the simulated portfolio shell. Content is derived
 * exclusively from the typed data modules so it stays in sync with the site.
 */
export const VIRTUAL_FILES: VirtualFile[] = [
  {
    path: "about.md",
    summary: "Identity, education, and philosophy",
    lines: [
      { text: `# ${PROFILE.name}`, tone: "cyan" },
      { text: `> ${PROFILE.tagline}`, tone: "accent" },
      {
        text: `Education: ${PROFILE.education.program} — ${PROFILE.education.institution}`,
      },
      { text: `Status: ${PROFILE.education.status}` },
      { text: `Interests: ${PROFILE.interests.join(", ")}` },
      { text: "" },
      ...PROFILE.biography.map((paragraph) => ({ text: paragraph })),
      { text: "" },
      { text: `Philosophy: ${PROFILE.philosophy}`, tone: "muted" },
    ],
  },
  {
    path: "certs.txt",
    summary: "Credential vault records",
    lines: [
      { text: "# Credential Vault", tone: "cyan" },
      ...ACHIEVEMENTS.flatMap((cert) => [
        {
          text: `[${cert.category}] ${cert.title}`,
          tone: "accent" as const,
        },
        {
          text: `  issuer: ${cert.issuer} · date: ${cert.date}`,
        },
        { text: `  ${cert.description}`, tone: "muted" as const },
      ]),
    ],
  },
  {
    path: "contact.txt",
    summary: "Verified contact channels",
    lines: [
      { text: "# Contact Channels", tone: "cyan" },
      {
        text: `Email: ${CONTACT_EMAIL.address}${CONTACT_EMAIL.isPlaceholder ? " (placeholder)" : ""}`,
      },
      ...CONTACT_LINKS.map((link) => ({
        text: `${link.label}: ${link.href ?? link.value}${link.isPlaceholder ? " (editable slot)" : ""}`,
      })),
    ],
  },
  {
    path: "experience.log",
    summary: "Roles and organizational involvement",
    lines: [
      { text: "# Experience Ledger", tone: "cyan" },
      ...EXPERIENCES.flatMap((experience) => [
        {
          text: `[${experience.category}] ${experience.position} @ ${experience.organization} (${experience.date})`,
          tone: "accent" as const,
        },
        { text: `  ${experience.description}` },
        { text: `  skills: ${experience.skills.join(", ")}`, tone: "muted" as const },
      ]),
    ],
  },
  {
    path: "projects.md",
    summary: "Current, draft, and archived projects",
    lines: [
      { text: "# Project Showcase", tone: "cyan" },
      ...PROJECTS.flatMap((project) => [
        {
          text: `## ${project.name} [${project.status}]`,
          tone: "accent" as const,
        },
        { text: `${project.tagline} (${project.category})` },
        { text: `  ${project.description}` },
        { text: `  stack: ${project.techStack.join(", ")}`, tone: "muted" as const },
      ]),
    ],
  },
  {
    path: "security.txt",
    summary: "Security posture quick reference",
    lines: [
      { text: "# Security Posture", tone: "cyan" },
      { text: "Disclosure: /.well-known/security.txt (RFC 9116)" },
      { text: "Headers: strict CSP, HSTS, X-Frame-Options DENY, COOP/CORP" },
      { text: "Input guards: HTTPS/mailto allowlist, local asset path checks" },
      { text: "Lab: all crypto helpers execute locally in your browser" },
    ],
  },
  {
    path: "skills.txt",
    summary: "Categorized technical skills",
    lines: [
      { text: "# Skills Matrix", tone: "cyan" },
      ...SKILL_CATEGORIES.flatMap((category) => [
        { text: `[${category.title}]`, tone: "accent" as const },
        {
          text: `  ${category.skills
            .map((skill) => `${skill.name} (${skill.level})`)
            .join(", ")}`,
        },
      ]),
    ],
  },
];

export const VIRTUAL_TREE_LINES = [
  "~/shadowtrace",
  ...VIRTUAL_FILES.map(
    (file, index) =>
      `${index === VIRTUAL_FILES.length - 1 ? "└──" : "├──"} ${file.path}`
  ),
];

export interface VirtualWorkspaceMatch {
  path: string;
  summary: string;
  matches: VirtualFileMatch[];
}

/**
 * Searches every virtual file's content, path, and summary for a pattern.
 * Returns one entry per matching file with its line-level matches.
 */
export function findVirtualFiles(
  pattern: string,
  files: readonly VirtualFile[] = VIRTUAL_FILES
): VirtualWorkspaceMatch[] {
  const needle = pattern.trim().toLowerCase();
  if (!needle) return [];

  return files.flatMap((file) => {
    const pathOrSummaryMatch =
      file.path.toLowerCase().includes(needle) ||
      file.summary.toLowerCase().includes(needle);
    const matches = searchVirtualLines(file, pattern);
    if (!pathOrSummaryMatch && matches.length === 0) return [];
    return [
      {
        path: file.path,
        summary: file.summary,
        matches,
      },
    ];
  });
}

export interface VirtualFileCounts {
  lines: number;
  words: number;
  characters: number;
}

export interface VirtualFileMatch {
  lineNumber: number;
  line: VirtualFileLine;
}

export function countVirtualFile(file: VirtualFile): VirtualFileCounts {
  const text = file.lines.map((line) => line.text).join("\n");
  const trimmed = text.trim();
  return {
    lines: file.lines.length,
    words: trimmed ? trimmed.split(/\s+/).length : 0,
    characters: text.length,
  };
}

export function searchVirtualLines(
  file: VirtualFile,
  pattern: string,
  options: { caseSensitive?: boolean } = {}
): VirtualFileMatch[] {
  const needle = pattern.trim();
  if (!needle) return [];

  const caseSensitive = options.caseSensitive ?? false;
  const haystackNeedle = caseSensitive ? needle : needle.toLowerCase();

  return file.lines.flatMap((line, index) => {
    const haystack = caseSensitive ? line.text : line.text.toLowerCase();
    return haystack.includes(haystackNeedle)
      ? [{ lineNumber: index + 1, line }]
      : [];
  });
}

export function headVirtualFile(
  file: VirtualFile,
  lineCount = 10
): VirtualFileLine[] {
  if (!Number.isInteger(lineCount) || lineCount <= 0) {
    throw new RangeError("Line count must be a positive integer.");
  }
  return file.lines.slice(0, lineCount);
}

export function tailVirtualFile(
  file: VirtualFile,
  lineCount = 10
): VirtualFileLine[] {
  if (!Number.isInteger(lineCount) || lineCount <= 0) {
    throw new RangeError("Line count must be a positive integer.");
  }
  return file.lines.slice(-lineCount);
}

export interface VirtualFileStats extends VirtualFileCounts {
  path: string;
  summary: string;
  bytes: number;
}

/**
 * Returns shell `stat` metadata for a virtual file, including UTF-8 byte size.
 */
export function statVirtualFile(file: VirtualFile): VirtualFileStats {
  const counts = countVirtualFile(file);
  const text = file.lines.map((line) => line.text).join("\n");
  return {
    path: file.path,
    summary: file.summary,
    ...counts,
    bytes: new TextEncoder().encode(text).length,
  };
}

export interface VirtualFileTypeInfo {
  extension: string;
  label: string;
  mimeType: string;
}

const VIRTUAL_FILE_TYPES: Record<
  string,
  { label: string; mimeType: string }
> = {
  md: { label: "Markdown document", mimeType: "text/markdown" },
  txt: { label: "Plain text file", mimeType: "text/plain" },
  log: { label: "Log file", mimeType: "text/plain" },
  json: { label: "JSON document", mimeType: "application/json" },
  csv: { label: "CSV table", mimeType: "text/csv" },
};

/**
 * Resolves a lightweight text-file type by extension for the `file` command.
 */
export function detectVirtualFileType(path: string): VirtualFileTypeInfo {
  const basename = path.trim().toLowerCase().split("/").pop() ?? "";
  const dotIndex = basename.lastIndexOf(".");
  const extension =
    dotIndex > 0 && dotIndex < basename.length - 1
      ? basename.slice(dotIndex + 1)
      : "";
  const known = VIRTUAL_FILE_TYPES[extension];
  return {
    extension,
    label: known?.label ?? "Text document",
    mimeType: known?.mimeType ?? "text/plain",
  };
}

export interface VirtualWorkspaceTotals {
  files: number;
  bytes: number;
  lines: number;
  words: number;
}

/**
 * Aggregates UTF-8 byte, line, and word counts across a virtual file set.
 */
export function getVirtualWorkspaceTotals(
  files: readonly VirtualFile[] = VIRTUAL_FILES
): VirtualWorkspaceTotals {
  return files.reduce<VirtualWorkspaceTotals>(
    (totals, file) => {
      const stats = statVirtualFile(file);
      return {
        files: totals.files + 1,
        bytes: totals.bytes + stats.bytes,
        lines: totals.lines + stats.lines,
        words: totals.words + stats.words,
      };
    },
    { files: 0, bytes: 0, lines: 0, words: 0 }
  );
}

/**
 * Resolves a flat virtual file path. Rejects traversal, directories, and
 * unknown names so the simulated shell cannot read outside its fixture set.
 */
export function readVirtualFile(rawPath: string): VirtualFile | null {
  const normalized = rawPath.trim().toLowerCase().replace(/^\.\//, "");
  if (
    !normalized ||
    normalized.includes("/") ||
    normalized.includes("\\") ||
    normalized.includes("..")
  ) {
    return null;
  }
  return VIRTUAL_FILES.find((file) => file.path === normalized) ?? null;
}

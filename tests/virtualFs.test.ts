import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { PROFILE } from "../src/data/profile";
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
} from "../src/lib/virtualFs";

describe("virtual portfolio filesystem", () => {
  test("lists flat, alphabetically sorted files with summaries and lines", () => {
    assert.equal(VIRTUAL_FILES.length >= 7, true);
    const paths = VIRTUAL_FILES.map((file) => file.path);
    assert.deepEqual(paths, [...paths].sort());

    for (const file of VIRTUAL_FILES) {
      assert.equal(file.summary.length > 0, true, file.path);
      assert.equal(file.lines.length > 0, true, file.path);
    }
  });

  test("reads files case-insensitively and with a ./ prefix", () => {
    const about = readVirtualFile("./about.md");
    assert.ok(about);
    assert.equal(about?.path, "about.md");
    assert.equal(
      about?.lines.some((line) => line.text.includes(PROFILE.name)),
      true
    );
    assert.equal(readVirtualFile("SKILLS.TXT")?.path, "skills.txt");
  });

  test("rejects traversal, directories, and unknown paths", () => {
    const rejected = [
      "",
      "   ",
      "../etc/passwd",
      "projects/vibes.md",
      "..\\secret",
      "unknown.txt",
      "/about.md",
    ];

    for (const candidate of rejected) {
      assert.equal(readVirtualFile(candidate), null, candidate);
    }
  });

  test("renders a workspace tree containing every virtual file", () => {
    assert.equal(VIRTUAL_TREE_LINES[0], "~/shadowtrace");
    assert.equal(VIRTUAL_TREE_LINES.length, VIRTUAL_FILES.length + 1);
    assert.equal(VIRTUAL_TREE_LINES.at(-1)?.startsWith("└──"), true);
  });

  test("counts lines, words, and characters deterministically", () => {
    const sample = {
      path: "sample.txt",
      summary: "Synthetic test file",
      lines: [
        { text: "alpha beta" },
        { text: "Gamma" },
        { text: "" },
      ],
    };

    assert.deepEqual(countVirtualFile(sample), {
      lines: 3,
      words: 3,
      characters: 17,
    });

    const about = readVirtualFile("about.md");
    assert.ok(about);
    const counts = countVirtualFile(about);
    assert.equal(counts.lines, about.lines.length);
    assert.equal(counts.words > 0, true);
    assert.equal(counts.characters > counts.words, true);
  });

  test("searches lines case-insensitively by default with line numbers", () => {
    const security = readVirtualFile("security.txt");
    assert.ok(security);

    const lower = searchVirtualLines(security, "csp");
    assert.equal(lower.length > 0, true);
    assert.equal(lower.every((match) => match.lineNumber >= 1), true);
    assert.equal(
      lower.every((match) => match.line.text.toLowerCase().includes("csp")),
      true
    );

    assert.deepEqual(
      searchVirtualLines(security, "csp", { caseSensitive: true }),
      []
    );
    assert.equal(
      searchVirtualLines(security, "CSP", { caseSensitive: true }).length > 0,
      true
    );
    assert.deepEqual(searchVirtualLines(security, "   "), []);
  });

  test("heads a bounded number of lines and validates the count", () => {
    const about = readVirtualFile("about.md");
    assert.ok(about);

    assert.deepEqual(headVirtualFile(about, 2), about.lines.slice(0, 2));
    assert.equal(headVirtualFile(about, 999).length, about.lines.length);
    assert.throws(() => headVirtualFile(about, 0), RangeError);
    assert.throws(() => headVirtualFile(about, 1.5), RangeError);
  });

  test("tails a bounded number of lines and validates the count", () => {
    const about = readVirtualFile("about.md");
    assert.ok(about);

    assert.deepEqual(tailVirtualFile(about, 2), about.lines.slice(-2));
    assert.equal(tailVirtualFile(about, 999).length, about.lines.length);
    assert.notDeepEqual(
      tailVirtualFile(about, 3),
      headVirtualFile(about, 3)
    );
    assert.throws(() => tailVirtualFile(about, 0), RangeError);
    assert.throws(() => tailVirtualFile(about, 2.5), RangeError);
  });

  test("stats virtual files with UTF-8 byte size and counts", () => {
    const about = readVirtualFile("about.md");
    assert.ok(about);

    const stats = statVirtualFile(about);
    const counts = countVirtualFile(about);
    assert.equal(stats.path, "about.md");
    assert.equal(stats.summary, about.summary);
    assert.equal(stats.lines, counts.lines);
    assert.equal(stats.words, counts.words);
    assert.equal(stats.characters, counts.characters);
    assert.equal(stats.bytes >= stats.characters, true);
  });

  test("searches every virtual file by content, path, and summary", () => {
    const matches = findVirtualFiles("security");
    assert.ok(matches.length > 0);
    for (const match of matches) {
      const file = readVirtualFile(match.path);
      assert.ok(file);
      assert.equal(file?.path, match.path);
    }

    const filenameMatch = findVirtualFiles("SKILLS.TXT");
    assert.equal(filenameMatch.length, 1);
    assert.equal(filenameMatch[0]?.path, "skills.txt");
    assert.deepEqual(
      filenameMatch[0]?.matches,
      searchVirtualLines(readVirtualFile("skills.txt")!, "SKILLS.TXT")
    );

    const custom = findVirtualFiles("needle", [
      {
        path: "notes.txt",
        summary: "Synthetic notes",
        lines: [{ text: "first" }, { text: "Needle in a haystack" }],
      },
      {
        path: "other.txt",
        summary: "Needle summary",
        lines: [{ text: "unrelated" }],
      },
    ]);
    assert.equal(custom.length, 2);
    assert.equal(custom[0]?.matches.length, 1);
    assert.equal(custom[0]?.matches[0]?.lineNumber, 2);
    assert.equal(custom[1]?.matches.length, 0);

    assert.deepEqual(findVirtualFiles(""), []);
    assert.deepEqual(findVirtualFiles("   "), []);
  });

  test("detects text file types by extension", () => {
    assert.deepEqual(detectVirtualFileType("about.md"), {
      extension: "md",
      label: "Markdown document",
      mimeType: "text/markdown",
    });
    assert.deepEqual(detectVirtualFileType("certs.txt"), {
      extension: "txt",
      label: "Plain text file",
      mimeType: "text/plain",
    });
    assert.equal(detectVirtualFileType("experience.log").label, "Log file");
    assert.equal(
      detectVirtualFileType("nested/config.JSON").mimeType,
      "application/json"
    );
    assert.equal(detectVirtualFileType("table.csv").label, "CSV table");
    assert.deepEqual(detectVirtualFileType("README"), {
      extension: "",
      label: "Text document",
      mimeType: "text/plain",
    });
    assert.equal(detectVirtualFileType("dir.with.dot/file").extension, "");
  });

  test("totals bytes, lines, words, and files across the workspace", () => {
    const totals = getVirtualWorkspaceTotals();
    const perFile = VIRTUAL_FILES.map(statVirtualFile);

    assert.equal(totals.files, VIRTUAL_FILES.length);
    assert.equal(
      totals.bytes,
      perFile.reduce((sum, stat) => sum + stat.bytes, 0)
    );
    assert.equal(
      totals.lines,
      perFile.reduce((sum, stat) => sum + stat.lines, 0)
    );
    assert.equal(
      totals.words,
      perFile.reduce((sum, stat) => sum + stat.words, 0)
    );

    assert.deepEqual(getVirtualWorkspaceTotals([]), {
      files: 0,
      bytes: 0,
      lines: 0,
      words: 0,
    });
    assert.deepEqual(
      getVirtualWorkspaceTotals([
        { path: "a.txt", summary: "A", lines: [{ text: "one two" }] },
      ]),
      { files: 1, bytes: 7, lines: 1, words: 2 }
    );
  });
});

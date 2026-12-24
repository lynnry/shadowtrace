import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { PROFILE } from "../src/data/profile";
import {
  VIRTUAL_FILES,
  VIRTUAL_TREE_LINES,
  readVirtualFile,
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
});

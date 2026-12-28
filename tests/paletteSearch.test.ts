import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  filterPaletteItems,
  type SearchablePaletteItem,
} from "../src/lib/paletteSearch";

interface TestItem extends SearchablePaletteItem {
  id: string;
}

const ITEMS: TestItem[] = [
  {
    id: "lab",
    group: "Workspace",
    label: "Open Security Lab",
    hint: "crypto-utils · local",
    keywords: ["crypto", "vault", "aes", "hash"],
  },
  {
    id: "shell",
    group: "Workspace",
    label: "Open Interactive Shell",
    hint: "aulia@kali",
    keywords: ["terminal", "transcript"],
  },
  {
    id: "resume",
    group: "Workspace",
    label: "Open Printable Resume",
    hint: "/resume",
    keywords: ["cv", "print", "pdf"],
  },
  {
    id: "preview",
    group: "Workspace",
    label: "Preview Resume Outline",
    hint: "cv --view",
    keywords: ["cv", "modal"],
  },
];

describe("filterPaletteItems", () => {
  test("returns a shallow copy for empty or punctuation-only queries", () => {
    const empty = filterPaletteItems(ITEMS, "   ");
    assert.deepEqual(empty, ITEMS);
    assert.notStrictEqual(empty, ITEMS);
    assert.deepEqual(
      filterPaletteItems(ITEMS, "..."),
      ITEMS
    );
  });

  test("matches keyword aliases in any token order", () => {
    assert.deepEqual(
      filterPaletteItems(ITEMS, "vault aes").map((item) => item.id),
      ["lab"]
    );
    assert.deepEqual(
      filterPaletteItems(ITEMS, "transcript shell").map((item) => item.id),
      ["shell"]
    );
    assert.deepEqual(
      filterPaletteItems(ITEMS, "pdf cv").map((item) => item.id),
      ["resume"]
    );
  });

  test("normalizes punctuation and matches label, hint, and group text", () => {
    assert.deepEqual(
      filterPaletteItems(ITEMS, "cv --view").map((item) => item.id),
      ["preview"]
    );
    assert.deepEqual(
      filterPaletteItems(ITEMS, "WORKSPACE resume").map((item) => item.id),
      ["resume", "preview"]
    );
    assert.deepEqual(
      filterPaletteItems(ITEMS, "open shell").map((item) => item.id),
      ["shell"]
    );
  });

  test("requires every token to match and preserves order", () => {
    assert.deepEqual(
      filterPaletteItems(ITEMS, "resume zzz"),
      []
    );
    assert.deepEqual(
      filterPaletteItems(ITEMS, "resume").map((item) => item.id),
      ["resume", "preview"]
    );
  });
});

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  MAX_RECENT_PALETTE_ITEMS,
  addRecentPaletteId,
  parseRecentPaletteIds,
  rankPaletteItems,
  type RankablePaletteItem,
} from "../src/lib/paletteRanking";

const ITEMS: RankablePaletteItem[] = [
  {
    id: "resume-preview",
    group: "Workspace",
    label: "Preview Resume Outline",
    hint: "cv --view",
    keywords: ["cv", "modal"],
  },
  {
    id: "resume-print",
    group: "Workspace",
    label: "Open Printable Resume",
    hint: "/resume",
    keywords: ["cv", "print", "pdf", "ats"],
  },
  {
    id: "security",
    group: "Workspace",
    label: "Open Security Posture",
    hint: "/security",
    keywords: ["headers", "csp", "hsts"],
  },
  {
    id: "lab",
    group: "Actions",
    label: "Open Security Lab",
    hint: "crypto-utils · local",
    keywords: ["crypto", "vault", "aes"],
  },
  {
    id: "shell",
    group: "Navigate",
    label: "Interactive Terminal",
    hint: "aulia@kali",
    keywords: ["shell", "zsh"],
  },
];

describe("rankPaletteItems", () => {
  test("preserves input order for empty queries", () => {
    const result = rankPaletteItems(ITEMS, "   ");
    assert.deepEqual(
      result.map((item) => item.id),
      ITEMS.map((item) => item.id)
    );
    assert.notStrictEqual(result, ITEMS);
  });

  test("ranks exact and prefix label matches ahead of keyword matches", () => {
    const security = rankPaletteItems(ITEMS, "security posture");
    assert.deepEqual(
      security.map((item) => item.id),
      ["security"]
    );

    const open = rankPaletteItems(ITEMS, "open");
    assert.deepEqual(
      open.map((item) => item.id),
      ["resume-print", "security", "lab"]
    );

    const cv = rankPaletteItems(ITEMS, "cv");
    assert.deepEqual(
      cv.map((item) => item.id),
      ["resume-preview", "resume-print"]
    );
  });

  test("keeps group order stable while ranking within each group", () => {
    const ranked = rankPaletteItems(ITEMS, "open");
    assert.deepEqual(
      ranked.map((item) => item.group),
      ["Workspace", "Workspace", "Actions"]
    );
  });

  test("uses recent ids as a tie-break boost", () => {
    const base = rankPaletteItems(ITEMS, "cv");
    assert.deepEqual(
      base.map((item) => item.id),
      ["resume-preview", "resume-print"]
    );
    const boosted = rankPaletteItems(ITEMS, "cv", ["resume-print"]);
    assert.deepEqual(
      boosted.map((item) => item.id),
      ["resume-print", "resume-preview"]
    );
  });
});

describe("palette recents helpers", () => {
  test("moves reused ids to the front and caps the list", () => {
    assert.deepEqual(addRecentPaletteId([], "lab"), ["lab"]);
    assert.deepEqual(addRecentPaletteId(["lab", "shell"], "lab"), [
      "lab",
      "shell",
    ]);
    assert.deepEqual(
      addRecentPaletteId(["a", "b", "c", "d", "e"], "f"),
      ["f", "a", "b", "c", "d"]
    );
    assert.equal(addRecentPaletteId([], "x", MAX_RECENT_PALETTE_ITEMS).length, 1);
    assert.deepEqual(addRecentPaletteId(["a"], "   "), ["a"]);
  });

  test("parses persisted payloads defensively", () => {
    assert.deepEqual(parseRecentPaletteIds(null), []);
    assert.deepEqual(parseRecentPaletteIds("not-json"), []);
    assert.deepEqual(parseRecentPaletteIds('{"id":"x"}'), []);
    assert.deepEqual(
      parseRecentPaletteIds('[" lab ", "lab", 42, "", "shell", "lab"]'),
      ["lab", "shell"]
    );
    assert.deepEqual(
      parseRecentPaletteIds(
        JSON.stringify(["a", "b", "c", "d", "e", "f", "g"])
      ),
      ["a", "b", "c", "d", "e"]
    );
  });
});

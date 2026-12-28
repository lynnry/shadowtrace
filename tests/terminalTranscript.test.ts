import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  buildTranscriptFilename,
  formatTerminalTranscript,
  type TranscriptEntry,
} from "../src/lib/terminalTranscript";

describe("terminal transcript helpers", () => {
  const entries: TranscriptEntry[] = [
    { lines: [{ text: "shadowtrace shell — simulated local environment" }] },
    {
      command: "whoami",
      lines: [{ text: "Name         : Aulia Rahmania Falah" }],
    },
    {
      command: "echo halo",
      lines: [{ text: "halo" }],
    },
  ];

  test("formats headers, prompts, and output deterministically", () => {
    const transcript = formatTerminalTranscript(entries, {
      handle: "aulia@kali",
      title: "Test transcript",
      generatedAt: "2026-12-28T10:00:00.000Z",
    });

    assert.equal(
      transcript,
      [
        "# Test transcript",
        "# Generated: 2026-12-28T10:00:00.000Z",
        "# Handle: aulia@kali",
        "",
        "shadowtrace shell — simulated local environment",
        "aulia@kali ~/portfolio $ whoami",
        "Name         : Aulia Rahmania Falah",
        "",
        "aulia@kali ~/portfolio $ echo halo",
        "halo",
        "",
      ].join("\n")
    );
  });

  test("uses defaults and serializes Date instances to ISO timestamps", () => {
    const transcript = formatTerminalTranscript(
      [{ command: "help", lines: [{ text: "Available commands:" }] }],
      { generatedAt: new Date("2026-12-28T11:30:00.000Z") }
    );

    assert.ok(transcript.startsWith("# Shadowtrace shell transcript\n"));
    assert.ok(transcript.includes("# Generated: 2026-12-28T11:30:00.000Z\n"));
    assert.ok(transcript.includes("aulia@kali ~/portfolio $ help\n"));
    assert.equal(transcript.endsWith("\n"), true);
    assert.equal(transcript.endsWith("\n\n"), false);
  });

  test("builds a timestamped .txt filename in local time", () => {
    assert.equal(
      buildTranscriptFilename(new Date(2026, 11, 28, 9, 5)),
      "shadowtrace-transcript-20261228-0905.txt"
    );
    assert.equal(
      buildTranscriptFilename(new Date(2027, 0, 3, 23, 59)),
      "shadowtrace-transcript-20270103-2359.txt"
    );
  });
});

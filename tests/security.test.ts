import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  isSafeLocalAssetPath,
  sanitizeExternalUrl,
  sanitizeTerminalInput,
} from "../src/lib/security";

describe("sanitizeExternalUrl", () => {
  test("accepts trimmed https and mailto URLs", () => {
    assert.equal(
      sanitizeExternalUrl("  https://github.com/lynnry  "),
      "https://github.com/lynnry"
    );
    assert.equal(
      sanitizeExternalUrl("https://example.com/path?q=1#section"),
      "https://example.com/path?q=1#section"
    );
    assert.equal(
      sanitizeExternalUrl("mailto:rahmaniafalah@gmail.com"),
      "mailto:rahmaniafalah@gmail.com"
    );
  });

  test("rejects dangerous schemes, relative paths, and malformed values", () => {
    const rejected = [
      "javascript:alert(1)",
      "JavaScript:alert(1)",
      "data:text/html,<script>alert(1)</script>",
      "http://example.com",
      "//evil.example/path",
      "/relative/path",
      "ftp://example.com/file",
      "https://exa mple.com",
      "not a url",
      "",
      null,
      undefined,
    ];

    for (const candidate of rejected) {
      assert.equal(sanitizeExternalUrl(candidate), null, String(candidate));
    }
  });

  test("rejects control characters consistently across repeated calls", () => {
    const poisoned = "\u0000https://example.com/a/b/c";
    for (let attempt = 0; attempt < 5; attempt += 1) {
      assert.equal(
        sanitizeExternalUrl(poisoned),
        null,
        `poisoned attempt ${attempt} should be rejected`
      );
    }

    const embedded = "https://example.com/\u0007admin";
    for (let attempt = 0; attempt < 5; attempt += 1) {
      assert.equal(sanitizeExternalUrl(embedded), null);
    }

    for (let attempt = 0; attempt < 5; attempt += 1) {
      assert.equal(
        sanitizeExternalUrl("https://example.com/clean"),
        "https://example.com/clean"
      );
    }
  });
});

describe("isSafeLocalAssetPath", () => {
  test("accepts rooted local asset paths", () => {
    assert.equal(isSafeLocalAssetPath("/images/project-pocketledger.svg"), true);
    assert.equal(isSafeLocalAssetPath("/documents/Aulia-Rahmania-Falah-CV.pdf"), true);
    assert.equal(isSafeLocalAssetPath("/certificates/cert.pdf"), true);
  });

  test("blocks traversal, protocol-relative, backslash, and non-rooted paths", () => {
    const rejected = [
      "//evil.example/image.png",
      "/images/../secret.pdf",
      "/images/..",
      "..\\secret.pdf",
      "/images\\secret.pdf",
      "images/photo.jpg",
      "https://example.com/image.png",
      "",
      null,
      undefined,
    ];

    for (const candidate of rejected) {
      assert.equal(isSafeLocalAssetPath(candidate), false, String(candidate));
    }
  });

  test("rejects control characters consistently across repeated calls", () => {
    const poisoned = "/images/\u0000cover.svg";
    for (let attempt = 0; attempt < 5; attempt += 1) {
      assert.equal(
        isSafeLocalAssetPath(poisoned),
        false,
        `poisoned attempt ${attempt} should be rejected`
      );
    }
    for (let attempt = 0; attempt < 5; attempt += 1) {
      assert.equal(isSafeLocalAssetPath("/images/cover.svg"), true);
    }
  });
});

describe("sanitizeTerminalInput", () => {
  test("strips ANSI escape sequences and ASCII control characters", () => {
    assert.equal(sanitizeTerminalInput("\u001b[31mwhoami\u001b[0m"), "whoami");
    assert.equal(sanitizeTerminalInput("a\u0000b\u0007c\u007F"), "abc");
    assert.equal(
      sanitizeTerminalInput("\u001b[2J\u001b[Hhelp"),
      "help"
    );
  });

  test("collapses spaces and strips control whitespace such as newlines", () => {
    assert.equal(
      sanitizeTerminalInput("  sha256    hello   world  "),
      "sha256 hello world"
    );
    assert.equal(sanitizeTerminalInput("echo first\nsecond"), "echo firstsecond");
  });

  test("caps input at 120 characters", () => {
    const longInput = "a".repeat(300);
    assert.equal(sanitizeTerminalInput(longInput).length, 120);
  });

  test("returns an empty string for non-string runtime values", () => {
    assert.equal(
      sanitizeTerminalInput(undefined as unknown as string),
      ""
    );
    assert.equal(sanitizeTerminalInput("   "), "");
  });
});

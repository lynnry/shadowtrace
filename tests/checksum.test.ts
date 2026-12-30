import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  compareChecksum,
  formatFileSize,
  isValidSha256Hex,
  normalizeChecksumHex,
} from "../src/lib/checksum";

const VALID_DIGEST =
  "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";

describe("checksum helpers", () => {
  test("normalizes prefixes, uppercase letters, and whitespace", () => {
    assert.equal(
      normalizeChecksumHex(`  SHA256: ${VALID_DIGEST.toUpperCase()}  `),
      VALID_DIGEST
    );
    assert.equal(
      normalizeChecksumHex(`sha-256 = ${VALID_DIGEST.slice(0, 32)} ${VALID_DIGEST.slice(32)}`),
      VALID_DIGEST
    );
    assert.equal(isValidSha256Hex(VALID_DIGEST), true);
    assert.equal(isValidSha256Hex(`sha256:${VALID_DIGEST}`), true);
    assert.equal(isValidSha256Hex("abc123"), false);
    assert.equal(isValidSha256Hex(`${VALID_DIGEST}0`), false);
  });

  test("compares expected and actual digests with clear states", () => {
    assert.deepEqual(compareChecksum("  ", VALID_DIGEST), {
      status: "empty",
      normalizedExpected: "",
    });
    assert.deepEqual(compareChecksum("not-a-digest", VALID_DIGEST), {
      status: "invalid",
      normalizedExpected: "not-a-digest",
    });
    assert.deepEqual(
      compareChecksum(`SHA256:${VALID_DIGEST.toUpperCase()}`, VALID_DIGEST),
      {
        status: "match",
        normalizedExpected: VALID_DIGEST,
      }
    );
    assert.equal(
      compareChecksum("0".repeat(64), VALID_DIGEST).status,
      "mismatch"
    );
  });

  test("formats byte counts across units", () => {
    assert.equal(formatFileSize(0), "0 B");
    assert.equal(formatFileSize(512), "512 B");
    assert.equal(formatFileSize(1536), "1.5 KB");
    assert.equal(formatFileSize(10 * 1024 * 1024), "10.0 MB");
    assert.equal(formatFileSize(-5), "0 B");
    assert.equal(formatFileSize(Number.NaN), "0 B");
  });
});

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  decodeBase32Bytes,
  decodeBase32Utf8,
  encodeBase32Bytes,
  encodeBase32Utf8,
} from "../src/lib/base32";

describe("base32 codec", () => {
  test("encodes RFC 4648 test vectors with canonical padding", () => {
    assert.equal(encodeBase32Utf8(""), "");
    assert.equal(encodeBase32Utf8("f"), "MY======");
    assert.equal(encodeBase32Utf8("fo"), "MZXQ====");
    assert.equal(encodeBase32Utf8("foo"), "MZXW6===");
    assert.equal(encodeBase32Utf8("foob"), "MZXW6YQ=");
    assert.equal(encodeBase32Utf8("fooba"), "MZXW6YTB");
    assert.equal(encodeBase32Utf8("foobar"), "MZXW6YTBOI======");
  });

  test("decodes padded and unpadded input case-insensitively", () => {
    assert.equal(decodeBase32Utf8("MZXW6YTBOI======"), "foobar");
    assert.equal(decodeBase32Utf8("mzxw6ytboi"), "foobar");
    assert.equal(decodeBase32Utf8("  MZXW 6YTB-OI====== "), "foobar");
  });

  test("round-trips multi-byte UTF-8 text", () => {
    const samples = ["shadowtrace", "Kali Linux 🐉", " keamanan siber "];
    for (const sample of samples) {
      assert.equal(decodeBase32Utf8(encodeBase32Utf8(sample)), sample);
      assert.deepEqual(
        decodeBase32Bytes(encodeBase32Utf8(sample)),
        new TextEncoder().encode(sample)
      );
    }
  });

  test("handles arbitrary byte values without UTF-8 decoding", () => {
    const bytes = Uint8Array.from([0, 1, 127, 128, 255, 42, 17]);
    const encoded = encodeBase32Bytes(bytes);
    assert.deepEqual(decodeBase32Bytes(encoded), bytes);
  });

  test("rejects invalid characters, lengths, and non-UTF-8 payloads", () => {
    assert.throws(() => decodeBase32Bytes("MZXW1==="), /Invalid Base32/);
    assert.throws(() => decodeBase32Bytes("A"), /Invalid Base32/);
    assert.throws(() => decodeBase32Bytes("ABC"), /Invalid Base32/);
    // 0xFF bytes are valid Base32 but not valid UTF-8.
    assert.throws(() => decodeBase32Utf8("77777777"), /Invalid Base32/);
  });

  test("treats whitespace-only input as an empty payload", () => {
    assert.deepEqual(decodeBase32Bytes("   \n\t "), new Uint8Array(0));
    assert.equal(decodeBase32Utf8("   "), "");
  });
});

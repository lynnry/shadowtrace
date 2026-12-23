import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  computeDigestHex,
  decodeBase64Utf8,
  encodeBase64Utf8,
  generateStrongPassword,
  hasWebCrypto,
  secureRandomInt,
} from "../src/lib/crypto";

const JWT_SAMPLE_HEADER =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9";

describe("Base64 UTF-8 codec", () => {
  test("round-trips ASCII, Unicode, and emoji payloads", () => {
    const samples = [
      "shadowtrace",
      "Kali Linux — cybersecurity",
      "日本語のテキスト",
      "🔐🛡️🧪",
      "",
    ];

    for (const sample of samples) {
      const encoded = encodeBase64Utf8(sample);
      assert.equal(decodeBase64Utf8(encoded), sample, sample);
    }
  });

  test("matches known Base64 output and tolerates surrounding whitespace on decode", () => {
    assert.equal(encodeBase64Utf8("hello"), "aGVsbG8=");
    assert.equal(decodeBase64Utf8("  aGVsbG8= \n"), "hello");
  });

  test("throws on invalid Base64", () => {
    assert.throws(() => decodeBase64Utf8("not-valid-base64$$$"));
  });
});

describe("Web Crypto digests", () => {
  test("reports SubtleCrypto availability in the test runtime", () => {
    assert.equal(hasWebCrypto(), true);
  });

  test("computes canonical SHA-256 and SHA-512 vectors", async () => {
    assert.equal(
      await computeDigestHex("abc", "SHA-256"),
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
    );
    assert.equal(
      await computeDigestHex("abc", "SHA-512"),
      "ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a" +
        "2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f"
    );
  });

  test("defaults to SHA-256 for UTF-8 input", async () => {
    assert.equal(
      await computeDigestHex(""),
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    );
    assert.equal(await computeDigestHex(JWT_SAMPLE_HEADER), await computeDigestHex(JWT_SAMPLE_HEADER, "SHA-256"));
  });
});

describe("secure random helpers", () => {
  test("secureRandomInt stays within bounds and validates arguments", () => {
    for (let attempt = 0; attempt < 200; attempt += 1) {
      const value = secureRandomInt(10);
      assert.equal(Number.isInteger(value), true);
      assert.equal(value >= 0 && value < 10, true);
    }

    assert.throws(() => secureRandomInt(0), RangeError);
    assert.throws(() => secureRandomInt(-3), RangeError);
    assert.throws(() => secureRandomInt(1.5), RangeError);
    assert.throws(() => secureRandomInt(2 ** 32 + 1), RangeError);
  });

  test("generateStrongPassword honors length and character classes", () => {
    const password = generateStrongPassword(20);
    assert.equal(password.length, 20);
    assert.match(password, /[a-z]/);
    assert.match(password, /[A-Z]/);
    assert.match(password, /[0-9]/);
    assert.match(password, /[!@#$%^&*()\-_=+\[\]{};:,.?]/);

    const other = generateStrongPassword(20);
    assert.notEqual(password, other);

    assert.equal(generateStrongPassword(8).length, 8);
    assert.throws(() => generateStrongPassword(7), RangeError);
    assert.throws(() => generateStrongPassword(12.5), RangeError);
  });
});

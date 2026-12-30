import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  computeBufferDigestHex,
  computeDigestHex,
  computeHmacHex,
  decryptTextWithPassphrase,
  decodeBase64Utf8,
  encodeBase64Utf8,
  encryptTextWithPassphrase,
  generateHexToken,
  generateStrongPassword,
  generateUuidV4,
  hasVaultCrypto,
  hasWebCrypto,
  secureRandomInt,
  VAULT_DEFAULT_ITERATIONS,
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

  test("hashes raw binary buffers for local file checksum verification", async () => {
    const bytes = new TextEncoder().encode("abc");
    const buffer = bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength
    ) as ArrayBuffer;
    assert.equal(
      await computeBufferDigestHex(buffer),
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
    );
    const empty = new ArrayBuffer(0);
    assert.equal(
      await computeBufferDigestHex(empty, "SHA-256"),
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    );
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

  test("generateUuidV4 returns RFC 9562 version/variant bits and unique values", () => {
    const first = generateUuidV4();
    const second = generateUuidV4();
    assert.match(
      first,
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );
    assert.notEqual(first, second);
  });

  test("generateHexToken honors byte bounds and emits lowercase hex", () => {
    const token = generateHexToken(16);
    assert.equal(token.length, 32);
    assert.match(token, /^[0-9a-f]+$/);
    assert.equal(generateHexToken().length, 48);
    assert.notEqual(generateHexToken(24), generateHexToken(24));

    assert.throws(() => generateHexToken(7), RangeError);
    assert.throws(() => generateHexToken(65), RangeError);
    assert.throws(() => generateHexToken(12.5), RangeError);
  });
});

describe("Web Crypto HMAC", () => {
  const message = "The quick brown fox jumps over the lazy dog";

  test("matches canonical HMAC-SHA256 and HMAC-SHA512 vectors", async () => {
    assert.equal(
      await computeHmacHex(message, "key", "SHA-256"),
      "f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8"
    );
    assert.equal(
      await computeHmacHex(message, "key", "SHA-512"),
      "b42af09057bac1e2d41708e48a902e09b5ff7f12ab428a4fe86653c73dd248fb" +
        "82f948a549f7b791a5b41915ee4d1ec3935357e4e2317250d0372afa2ebeeb3a"
    );
  });

  test("defaults to SHA-256, handles UTF-8, and rejects empty secrets", async () => {
    assert.equal(
      await computeHmacHex(message, "key"),
      await computeHmacHex(message, "key", "SHA-256")
    );
    assert.equal(
      await computeHmacHex("kunci rahasia 🔐", "rahasia"),
      await computeHmacHex("kunci rahasia 🔐", "rahasia", "SHA-256")
    );
    await assert.rejects(() => computeHmacHex("message", ""), /secret/);
  });
});

describe("AES-GCM passphrase vault", () => {
  test("round-trips UTF-8 text and uses fresh salt/IV per encryption", async () => {
    const plaintext = "Baris satu 🔐\nBaris dua — shadowtrace";
    const passphrase = "correct horse battery staple";

    const first = await encryptTextWithPassphrase(plaintext, passphrase, 10_000);
    const second = await encryptTextWithPassphrase(plaintext, passphrase, 10_000);

    assert.match(first, /^stvault:v1:10000:/);
    assert.notEqual(first, second);
    assert.equal(await decryptTextWithPassphrase(first, passphrase), plaintext);
    assert.equal(await decryptTextWithPassphrase(second, passphrase), plaintext);
    assert.equal(hasVaultCrypto(), true);
  });

  test("uses the documented default iteration count", async () => {
    const envelope = await encryptTextWithPassphrase(
      "local vault note",
      "demo-passphrase"
    );
    assert.ok(
      envelope.startsWith(`stvault:v1:${VAULT_DEFAULT_ITERATIONS}:`)
    );
    assert.equal(
      await decryptTextWithPassphrase(envelope, "demo-passphrase"),
      "local vault note"
    );
  });

  test("rejects wrong passphrases and tampered ciphertext", async () => {
    const envelope = await encryptTextWithPassphrase(
      "secret value",
      "strong-passphrase",
      10_000
    );

    await assert.rejects(
      () => decryptTextWithPassphrase(envelope, "wrong-passphrase"),
      /Unable to decrypt/
    );

    const parts = envelope.split(":");
    const ciphertext = parts[5] ?? "";
    const midpoint = Math.floor(ciphertext.length / 2);
    const original = ciphertext[midpoint] ?? "A";
    const replacement = original === "A" ? "B" : "A";
    const tampered = [...parts];
    tampered[5] =
      ciphertext.slice(0, midpoint) +
      replacement +
      ciphertext.slice(midpoint + 1);

    await assert.rejects(
      () => decryptTextWithPassphrase(tampered.join(":"), "strong-passphrase"),
      /Unable to decrypt|Malformed/
    );
  });

  test("validates passphrase, plaintext, iterations, and envelope shape", async () => {
    await assert.rejects(
      () => encryptTextWithPassphrase("", "strong-passphrase"),
      /cannot be empty/
    );
    await assert.rejects(
      () => encryptTextWithPassphrase("secret", "short"),
      /at least 8/
    );
    await assert.rejects(
      () => encryptTextWithPassphrase("secret", "strong-passphrase", 9_999),
      (error: unknown) => error instanceof RangeError
    );
    await assert.rejects(
      () => encryptTextWithPassphrase("secret", "strong-passphrase", 1_000_001),
      (error: unknown) => error instanceof RangeError
    );
    await assert.rejects(
      () => decryptTextWithPassphrase("not-an-envelope", "strong-passphrase"),
      /Malformed/
    );
    await assert.rejects(
      () =>
        decryptTextWithPassphrase(
          "stvault:v2:10000:AAAA:BBBB:CCCC",
          "strong-passphrase"
        ),
      /Malformed/
    );
    await assert.rejects(
      () =>
        decryptTextWithPassphrase(
          "stvault:v1:10000:AAAA:BBBB:CCCC",
          "strong-passphrase"
        ),
      /Malformed/
    );
    await assert.rejects(
      () =>
        decryptTextWithPassphrase(
          "stvault:v1:10000:AAAAAAAAAAAAAAAAAAAAAA==:AAAAAAAAAAAAAAAA:AAAAAAAAAAAAAAAAAAAAAA==",
          ""
        ),
      /required/
    );
  });
});

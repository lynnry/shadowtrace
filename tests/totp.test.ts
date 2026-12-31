import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { encodeBase32Utf8 } from "../src/lib/base32";
import {
  generateTotp,
  getTotpCounter,
  getTotpRemainingSeconds,
  TOTP_DEFAULT_PERIOD,
} from "../src/lib/totp";

const RFC_SHA1_SECRET = encodeBase32Utf8("12345678901234567890");
const RFC_SHA256_SECRET = encodeBase32Utf8("12345678901234567890123456789012");
const RFC_SHA512_SECRET = encodeBase32Utf8(
  "1234567890123456789012345678901234567890123456789012345678901234"
);

describe("TOTP helpers", () => {
  test("computes RFC 6238 moving factors and remaining seconds", () => {
    assert.equal(getTotpCounter(0), 0);
    assert.equal(getTotpCounter(59_000), 1);
    assert.equal(getTotpCounter(30_000), 1);
    assert.equal(getTotpCounter(59_999), 1);
    assert.equal(getTotpRemainingSeconds(0), TOTP_DEFAULT_PERIOD);
    assert.equal(getTotpRemainingSeconds(1_000), 29);
    assert.equal(getTotpRemainingSeconds(29_999), 1);
  });

  test("rejects non-finite timestamps and invalid periods", () => {
    assert.throws(() => getTotpCounter(Number.NaN), /finite/);
    assert.throws(() => getTotpCounter(0, 0), /between 1 and 300/);
    assert.throws(() => getTotpCounter(0, 1.5), /integer/);
  });

  test("matches RFC 6238 SHA-1 vectors (6 and 8 digits)", async () => {
    const low = await generateTotp(RFC_SHA1_SECRET, {
      digits: 8,
      timestamp: 59_000,
      algorithm: "SHA-1",
    });
    assert.equal(low.code, "94287082");
    assert.equal(low.counter, 1);
    assert.equal(low.remainingSeconds, 1);

    const mid = await generateTotp(RFC_SHA1_SECRET, {
      digits: 8,
      timestamp: 1_111_111_109_000,
      algorithm: "SHA-1",
    });
    assert.equal(mid.code, "07081804");

    const high = await generateTotp(RFC_SHA1_SECRET, {
      digits: 8,
      timestamp: 20_000_000_000_000,
      algorithm: "SHA-1",
    });
    assert.equal(high.code, "65353130");

    const short = await generateTotp(RFC_SHA1_SECRET, {
      timestamp: 59_000,
    });
    assert.equal(short.code, "287082");
    assert.equal(short.digits, 6);
    assert.equal(short.period, TOTP_DEFAULT_PERIOD);
  });

  test("matches RFC 6238 SHA-256 and SHA-512 vectors", async () => {
    const sha256 = await generateTotp(RFC_SHA256_SECRET, {
      digits: 8,
      timestamp: 59_000,
      algorithm: "SHA-256",
    });
    assert.equal(sha256.code, "46119246");

    const sha512 = await generateTotp(RFC_SHA512_SECRET, {
      digits: 8,
      timestamp: 59_000,
      algorithm: "SHA-512",
    });
    assert.equal(sha512.code, "90693936");
  });

  test("rejects empty secrets and invalid options", async () => {
    await assert.rejects(() => generateTotp(""), /cannot be empty/);
    await assert.rejects(() => generateTotp("   "), /cannot be empty/);
    await assert.rejects(
      () => generateTotp(RFC_SHA1_SECRET, { digits: 7 as 6 }),
      /6 or 8/
    );
    await assert.rejects(
      () => generateTotp(RFC_SHA1_SECRET, { period: 0 }),
      /between 1 and 300/
    );
  });
});

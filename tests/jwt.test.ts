import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { decodeJwt, getJwtExpiryStatus } from "../src/lib/jwt";

const SAMPLE_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9." +
  "eyJzdWIiOiJhdWxpYUBrYWxpIiwicm9sZSI6InNlY3VyaXR5LWxlYXJuZXIiLCJpYXQiOjE3NjY0NDAwMDAsImV4cCI6MTg5MzQ1NjAwMH0." +
  "c2FtcGxlLXNpZ25hdHVyZQ";

function base64Url(value: string): string {
  return Buffer.from(value, "utf8").toString("base64url");
}

describe("decodeJwt", () => {
  test("decodes a compact token into header, payload, and signature metadata", () => {
    const decoded = decodeJwt(SAMPLE_JWT);
    assert.deepEqual(decoded.header, { alg: "HS256", typ: "JWT" });
    assert.deepEqual(decoded.payload, {
      sub: "aulia@kali",
      role: "security-learner",
      iat: 1766440000,
      exp: 1893456000,
    });
    assert.equal(decoded.signature, "c2FtcGxlLXNpZ25hdHVyZQ");
    assert.equal(decoded.hasSignature, true);
  });

  test("supports Base64URL characters and missing signatures", () => {
    const token = `${base64Url('{"alg":"none"}')}.${base64Url(
      '{"sub":"user","data":"~~~???"}'
    )}.`;
    const decoded = decodeJwt(token);
    assert.equal(decoded.header.alg, "none");
    assert.equal(decoded.payload.data, "~~~???");
    assert.equal(decoded.hasSignature, false);
  });

  test("trims whitespace around the token", () => {
    assert.equal(decodeJwt(`  ${SAMPLE_JWT}\n`).header.typ, "JWT");
  });

  test("rejects malformed token structures and JSON payloads", () => {
    const invalidTokens = [
      "",
      "only-one-segment",
      "two.segments",
      "a.b.c.d",
      `.${base64Url('{"sub":"x"}')}.sig`,
      `${base64Url('{"alg":"HS256"}')}..sig`,
      `not-json.${base64Url('{"sub":"x"}')}.sig`,
      `${base64Url("not json")}.${base64Url('{"sub":"x"}')}.sig`,
      `${base64Url("[1,2]")}.${base64Url('{"sub":"x"}')}.sig`,
      `${base64Url('{"alg":"HS256"}')}.${base64Url('"just-a-string"')}.sig`,
    ];

    for (const token of invalidTokens) {
      assert.throws(() => decodeJwt(token), /JWT/, token);
    }
  });
});

describe("getJwtExpiryStatus", () => {
  const now = 1_800_000_000_000;

  test("reports missing and invalid exp claims", () => {
    assert.deepEqual(getJwtExpiryStatus({}, now), { state: "missing" });
    assert.deepEqual(getJwtExpiryStatus({ exp: "tomorrow" }, now), {
      state: "invalid",
    });
    assert.deepEqual(getJwtExpiryStatus({ exp: Number.NaN }, now), {
      state: "invalid",
    });
    assert.deepEqual(getJwtExpiryStatus({ exp: 1e20 }, now), {
      state: "invalid",
    });
  });

  test("distinguishes valid and expired tokens", () => {
    const valid = getJwtExpiryStatus({ exp: now / 1000 + 60 }, now);
    assert.equal(valid.state, "valid");
    if (valid.state === "valid") {
      assert.equal(valid.expiresAt.getTime(), now + 60_000);
    }

    const expired = getJwtExpiryStatus({ exp: now / 1000 - 60 }, now);
    assert.equal(expired.state, "expired");
    if (expired.state === "expired") {
      assert.equal(expired.expiresAt.getTime(), now - 60_000);
    }
  });

  test("treats the exact expiry second as expired", () => {
    assert.equal(getJwtExpiryStatus({ exp: now / 1000 }, now).state, "expired");
  });
});

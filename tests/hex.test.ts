import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { decodeHexUtf8, encodeHexUtf8 } from "../src/lib/hex";

describe("hex text codec", () => {
  test("encodes UTF-8 text as lowercase hex bytes", () => {
    assert.equal(encodeHexUtf8(""), "");
    assert.equal(encodeHexUtf8("A"), "41");
    assert.equal(encodeHexUtf8("shadowtrace"), "736861646f777472616365");
    assert.equal(
      encodeHexUtf8("é"),
      Array.from(new TextEncoder().encode("é"))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("")
    );
  });

  test("decodes uppercase, spaced, and 0x-prefixed hex", () => {
    assert.equal(decodeHexUtf8("736861646F777472616365"), "shadowtrace");
    assert.equal(decodeHexUtf8(" 73 68 61 64 6f 77 "), "shadow");
    assert.equal(decodeHexUtf8("0x73686164"), "shad");
    assert.equal(decodeHexUtf8(""), "");
    assert.equal(decodeHexUtf8("   "), "");
  });

  test("round-trips ASCII, Unicode, and emoji payloads", () => {
    for (const sample of ["Kali Linux", "keamanan siber 🔐", "日本語"]) {
      assert.equal(decodeHexUtf8(encodeHexUtf8(sample)), sample);
    }
  });

  test("rejects odd lengths, invalid characters, and non-UTF-8 bytes", () => {
    assert.throws(() => decodeHexUtf8("abc"), /Invalid hex input/);
    assert.throws(() => decodeHexUtf8("zz"), /Invalid hex input/);
    assert.throws(() => decodeHexUtf8("0x"), /Invalid hex input/);
    assert.throws(() => decodeHexUtf8("ff"), /Invalid hex input/);
    assert.throws(() => decodeHexUtf8("c328"), /Invalid hex input/);
  });
});

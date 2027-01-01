import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  derivePbkdf2,
  PBKDF2_DEFAULT_ITERATIONS,
  PBKDF2_MAX_ITERATIONS,
  PBKDF2_MIN_ITERATIONS,
} from "../src/lib/kdf";

describe("derivePbkdf2", () => {
  test("matches known PBKDF2-HMAC-SHA256 and SHA-512 vectors", async () => {
    const sha256 = await derivePbkdf2("password", "salt", {
      iterations: 4096,
      hash: "SHA-256",
      length: 32,
    });
    assert.equal(
      sha256.hex,
      "c5e478d59288c841aa530db6845c4c8d962893a001ce4e11a4963873aa98134a"
    );
    assert.equal(sha256.base64, "xeR41ZKIyEGqUw22hFxMjZYok6ABzk4RpJY4c6qYE0o=");
    assert.equal(sha256.iterations, 4096);
    assert.equal(sha256.hash, "SHA-256");
    assert.equal(sha256.length, 32);

    const sha512 = await derivePbkdf2("password", "salt", {
      iterations: 4096,
      hash: "SHA-512",
      length: 64,
    });
    assert.equal(
      sha512.hex,
      "d197b1b33db0143e018b12f3d1d1479e6cdebdcc97c5c0f87f6902e072f457b5143f30602641b3d55cd335988cb36b84376060ecd532e039b742a239434af2d5"
    );
    assert.equal(
      sha512.base64,
      "0Zexsz2wFD4BixLz0dFHnmzevcyXxcD4f2kC4HL0V7UUPzBgJkGz1VzTNZiMs2uEN2Bg7NUy4Dm3QqI5Q0ry1Q=="
    );
  });

  test("uses documented defaults and supports UTF-8 inputs", async () => {
    const result = await derivePbkdf2("kata sandi 🔐", "garam-kali", {
      iterations: PBKDF2_MIN_ITERATIONS,
    });
    assert.equal(result.iterations, PBKDF2_MIN_ITERATIONS);
    assert.equal(result.hash, "SHA-256");
    assert.equal(result.length, 32);
    assert.equal(result.hex.length, 64);
    assert.match(result.hex, /^[0-9a-f]+$/);
    assert.equal(PBKDF2_DEFAULT_ITERATIONS, 210_000);
    assert.equal(PBKDF2_MAX_ITERATIONS, 2_000_000);

    const same = await derivePbkdf2("kata sandi 🔐", "garam-kali", {
      iterations: PBKDF2_MIN_ITERATIONS,
    });
    assert.equal(result.hex, same.hex);
  });

  test("rejects empty inputs and out-of-range options", async () => {
    await assert.rejects(() => derivePbkdf2("", "salt"), /cannot be empty/);
    await assert.rejects(() => derivePbkdf2("pass", ""), /cannot be empty/);
    await assert.rejects(
      () => derivePbkdf2("pass", "salt", { iterations: 0 }),
      /Iterations must be/
    );
    await assert.rejects(
      () => derivePbkdf2("pass", "salt", { iterations: 999 }),
      /Iterations must be/
    );
    await assert.rejects(
      () => derivePbkdf2("pass", "salt", {
        iterations: PBKDF2_MAX_ITERATIONS + 1,
      }),
      /Iterations must be/
    );
    await assert.rejects(
      () => derivePbkdf2("pass", "salt", { iterations: 4096.5 }),
      /Iterations must be/
    );
    await assert.rejects(
      () => derivePbkdf2("pass", "salt", { hash: "MD5" as "SHA-256" }),
      /Unsupported PBKDF2 hash/
    );
    await assert.rejects(
      () => derivePbkdf2("pass", "salt", { length: 8 }),
      /key length/
    );
    await assert.rejects(
      () => derivePbkdf2("pass", "salt", { length: 256 }),
      /key length/
    );
  });
});

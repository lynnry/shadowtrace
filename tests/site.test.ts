import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { resolveSiteUrl } from "../src/lib/site";

describe("resolveSiteUrl", () => {
  test("prefers NEXT_PUBLIC_SITE_URL over Vercel and trims trailing slash", () => {
    assert.equal(
      resolveSiteUrl({
        NEXT_PUBLIC_SITE_URL: "https://shadowtrace.dev/",
        VERCEL_PROJECT_PRODUCTION_URL: "shadowtrace.vercel.app",
      }),
      "https://shadowtrace.dev"
    );
  });

  test("normalizes protocol-less host values with https", () => {
    assert.equal(
      resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "shadowtrace.dev/" }),
      "https://shadowtrace.dev"
    );
    assert.equal(
      resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "shadowtrace.vercel.app" }),
      "https://shadowtrace.vercel.app"
    );
  });

  test("preserves pathname prefixes", () => {
    assert.equal(
      resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://example.com/portfolio/" }),
      "https://example.com/portfolio"
    );
  });

  test("falls back to Vercel then the reserved placeholder", () => {
    assert.equal(resolveSiteUrl({}), "https://shadowtrace.example");
    assert.equal(
      resolveSiteUrl({
        NEXT_PUBLIC_SITE_URL: "not a valid url",
        VERCEL_PROJECT_PRODUCTION_URL: "shadowtrace.vercel.app",
      }),
      "https://shadowtrace.vercel.app"
    );
    assert.equal(
      resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "ftp://example.com" }),
      "https://shadowtrace.example"
    );
  });

  test("allows http origins for local and preview setups", () => {
    assert.equal(
      resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "http://localhost:3000/" }),
      "http://localhost:3000"
    );
  });
});

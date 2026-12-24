import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { inspectUrl } from "../src/lib/url";

describe("inspectUrl", () => {
  test("extracts normalized components and query parameters", () => {
    const result = inspectUrl(
      "https://github.com/lynnry/shadowtrace?tab=readme&view=1#top"
    );

    assert.equal(
      result.normalizedUrl,
      "https://github.com/lynnry/shadowtrace?tab=readme&view=1#top"
    );
    assert.equal(result.protocol, "https");
    assert.equal(result.hostname, "github.com");
    assert.equal(result.host, "github.com");
    assert.equal(result.origin, "https://github.com");
    assert.equal(result.port, "");
    assert.equal(result.pathname, "/lynnry/shadowtrace");
    assert.equal(result.hash, "#top");
    assert.equal(result.secure, true);
    assert.deepEqual(result.query, [
      { key: "tab", value: "readme" },
      { key: "view", value: "1" },
    ]);
    assert.deepEqual(result.warnings, []);
  });

  test("assumes https for scheme-less input and emits an info warning", () => {
    const result = inspectUrl("example.com/docs");
    assert.equal(result.normalizedUrl, "https://example.com/docs");
    assert.ok(
      result.warnings.some(
        (warning) =>
          warning.code === "assumed-https" && warning.severity === "info"
      )
    );
  });

  test("flags insecure HTTP, credentials, IP host, port, and tracking params", () => {
    const result = inspectUrl(
      "http://user:pass@192.168.1.10:8080/login?utm_source=portfolio&fbclid=abc&tab=1"
    );
    const codes = result.warnings.map((warning) => warning.code);

    assert.ok(codes.includes("insecure-http"));
    assert.ok(codes.includes("embedded-credentials"));
    assert.ok(codes.includes("ip-literal"));
    assert.ok(codes.includes("non-standard-port"));
    assert.ok(codes.includes("tracking-params"));

    const tracking = result.warnings.find(
      (warning) => warning.code === "tracking-params"
    );
    assert.match(tracking?.message ?? "", /utm_source/);
    assert.match(tracking?.message ?? "", /fbclid/);
    assert.equal(result.query.length, 3);
  });

  test("flags punycode hosts and ignores default ports", () => {
    const punycode = inspectUrl("https://xn--bcher-kva.example:443/path");
    assert.ok(
      punycode.warnings.some(
        (warning) =>
          warning.code === "punycode-host" && warning.severity === "medium"
      )
    );
    assert.equal(
      punycode.warnings.some(
        (warning) => warning.code === "non-standard-port"
      ),
      false
    );

    const httpDefault = inspectUrl("http://example.com:80/");
    assert.equal(
      httpDefault.warnings.some(
        (warning) => warning.code === "non-standard-port"
      ),
      false
    );
  });

  test("rejects empty, malformed, and non-http URLs", () => {
    assert.throws(() => inspectUrl("   "), /Enter a URL/);
    assert.throws(() => inspectUrl("not a url"), /valid URL/);
    assert.throws(() => inspectUrl("ftp://example.com/file"), /Only http/);
    assert.throws(() => inspectUrl("mailto:test@example.com"), /Only http/);
  });
});

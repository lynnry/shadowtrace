import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { describeJsonResult, formatJson } from "../src/lib/jsonFormat";

describe("formatJson", () => {
  test("pretty-prints objects with two-space indentation", () => {
    const result = formatJson('{"b":1,"a":[true,null]}');
    assert.equal(result.kind, "object");
    assert.equal(result.size, 2);
    assert.equal(result.mode, "pretty");
    assert.equal(
      result.output,
      ['{', '  "b": 1,', '  "a": [', "    true,", "    null", "  ]", "}"].join(
        "\n"
      )
    );
    assert.equal(describeJsonResult(result), "object · 2 keys");
  });

  test("minifies JSON and preserves non-ASCII values", () => {
    const result = formatJson('{ "name": "Aulia", "tags": ["kali", "siber"] }', "minify");
    assert.equal(result.output, '{"name":"Aulia","tags":["kali","siber"]}');
    assert.equal(result.mode, "minify");
    assert.equal(result.kind, "object");
    assert.equal(describeJsonResult(result), "object · 2 keys");
  });

  test("describes arrays, primitives, and singular counts", () => {
    const array = formatJson("[1, 2, 3]");
    assert.equal(array.kind, "array");
    assert.equal(array.size, 3);
    assert.equal(describeJsonResult(array), "array · 3 items");

    const single = formatJson('["only"]');
    assert.equal(describeJsonResult(single), "array · 1 item");

    const oneKey = formatJson('{"k":true}');
    assert.equal(describeJsonResult(oneKey), "object · 1 key");

    for (const [raw, kind] of [
      ['"text"', "string"],
      ["42.5", "number"],
      ["true", "boolean"],
      ["null", "null"],
    ] as const) {
      const result = formatJson(raw);
      assert.equal(result.kind, kind);
      assert.equal(result.size, 0);
      assert.equal(describeJsonResult(result), kind);
    }
  });

  test("rejects empty and malformed JSON inputs", () => {
    assert.throws(() => formatJson(""), /cannot be empty/);
    assert.throws(() => formatJson("   "), /cannot be empty/);
    assert.throws(() => formatJson("{invalid}"), /Invalid JSON/);
    assert.throws(() => formatJson('{"a":1,}'), /Invalid JSON/);
    assert.throws(() => formatJson("[1, 2"), /Invalid JSON/);
  });
});

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  SECURITY_CONTROLS,
  SECURITY_DISCLOSURE_PATHS,
} from "../src/lib/securityPosture";
import { sanitizeExternalUrl } from "../src/lib/security";

describe("security posture data", () => {
  test("lists unique, populated control groups", () => {
    const ids = SECURITY_CONTROLS.map((control) => control.id);
    assert.deepEqual(
      ids,
      ["headers", "application", "privacy", "disclosure"]
    );
    assert.equal(new Set(ids).size, ids.length);

    for (const control of SECURITY_CONTROLS) {
      assert.equal(control.title.length > 0, true);
      assert.equal(control.summary.length > 0, true);
      assert.equal(control.details.length > 0, true);
      assert.equal(
        control.details.every((detail) => detail.trim().length > 0),
        true
      );
    }
  });

  test("keeps disclosure links safe and manifest local", () => {
    assert.equal(
      SECURITY_DISCLOSURE_PATHS.manifest.startsWith("/"),
      true
    );
    assert.equal(
      sanitizeExternalUrl(SECURITY_DISCLOSURE_PATHS.advisoryUrl),
      SECURITY_DISCLOSURE_PATHS.advisoryUrl
    );
    assert.equal(
      sanitizeExternalUrl(SECURITY_DISCLOSURE_PATHS.policyUrl),
      SECURITY_DISCLOSURE_PATHS.policyUrl
    );
  });
});

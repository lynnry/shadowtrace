import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { CONTACT_EMAIL, CONTACT_LINKS } from "../src/data/contact";
import { PROFILE } from "../src/data/profile";
import { buildVcard, buildVcardFilename } from "../src/lib/vcard";

describe("vCard contact builder", () => {
  test("emits a valid CRLF vCard 4.0 envelope with verified identity", () => {
    const card = buildVcard();

    assert.ok(card.startsWith("BEGIN:VCARD\r\n"));
    assert.ok(card.endsWith("END:VCARD\r\n"));
    assert.ok(card.includes("\r\nVERSION:4.0\r\n"));
    assert.ok(card.includes(`\r\nFN:${PROFILE.name}\r\n`));
    assert.ok(card.includes(`\r\nNICKNAME:${PROFILE.shortName}\r\n`));
    assert.ok(card.includes(`\r\nORG:${PROFILE.education.institution}\r\n`));

    const lines = card.split("\r\n").filter(Boolean);
    assert.equal(lines.filter((line) => line === "BEGIN:VCARD").length, 1);
    assert.equal(lines.filter((line) => line === "END:VCARD").length, 1);
    assert.equal(lines.some((line) => /\r|\n/.test(line)), false);
  });

  test("omits placeholder email and placeholder social slots", () => {
    const card = buildVcard();

    if (CONTACT_EMAIL.isPlaceholder) {
      assert.equal(card.includes("EMAIL"), false);
      assert.equal(card.includes(CONTACT_EMAIL.address), false);
    } else {
      assert.ok(card.includes(`EMAIL;TYPE=work:${CONTACT_EMAIL.address}`));
    }

    for (const link of CONTACT_LINKS) {
      if (link.isPlaceholder) {
        assert.equal(card.includes(link.value), false);
      }
    }
  });

  test("includes only verified HTTPS profile URLs with type labels", () => {
    const card = buildVcard();
    const urlLines = card
      .split("\r\n")
      .filter((line) => line.startsWith("URL;TYPE="));
    const expected = CONTACT_LINKS.filter(
      (link) =>
        !link.isPlaceholder &&
        typeof link.href === "string" &&
        link.href.startsWith("https://")
    );

    assert.equal(urlLines.length, expected.length);
    for (const line of urlLines) {
      const url = line.slice(line.indexOf(":") + 1);
      assert.equal(url.startsWith("https://"), true, line);
    }
    assert.equal(card.includes("mailto:"), false);
  });

  test("derives a safe contact filename from the owner name", () => {
    assert.equal(
      buildVcardFilename("Aulia Rahmania Falah"),
      "aulia-rahmania-falah-contact.vcf"
    );
    assert.equal(buildVcardFilename("  "), "shadowtrace-contact.vcf");
    assert.equal(
      buildVcardFilename("../../Aulia / Falah!!"),
      "aulia-falah-contact.vcf"
    );
  });
});

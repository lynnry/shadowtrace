import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { ACHIEVEMENTS } from "../src/data/achievements";
import { CONTACT_EMAIL, CONTACT_LINKS } from "../src/data/contact";
import { EXPERIENCES } from "../src/data/experience";
import { PROFILE } from "../src/data/profile";
import { PROJECTS } from "../src/data/projects";
import { SKILL_CATEGORIES } from "../src/data/skills";
import {
  buildResumePlainText,
  buildResumeTextFilename,
} from "../src/lib/resumeText";

describe("buildResumePlainText", () => {
  test("includes verified identity, sections, and all entries", () => {
    const text = buildResumePlainText();

    assert.ok(text.startsWith(`${PROFILE.name}\n`));
    assert.ok(text.includes(PROFILE.subtitle));
    assert.ok(
      text.includes(
        `${PROFILE.education.program} — ${PROFILE.education.institution}`
      )
    );

    for (const heading of [
      "PROFILE",
      "EXPERIENCE",
      "PROJECTS",
      "SKILLS",
      "CREDENTIALS & RECORDS",
    ]) {
      assert.ok(text.includes(`\n${heading}\n`), heading);
    }

    for (const experience of EXPERIENCES) {
      assert.ok(text.includes(experience.position));
      assert.ok(text.includes(experience.organization));
    }
    for (const project of PROJECTS) {
      assert.ok(text.includes(project.name));
    }
    for (const category of SKILL_CATEGORIES) {
      assert.ok(text.includes(`${category.title}:`));
    }
    for (const certificate of ACHIEVEMENTS) {
      assert.ok(text.includes(certificate.title));
    }
  });

  test("omits placeholder contacts and keeps verified external links", () => {
    const text = buildResumePlainText();

    if (CONTACT_EMAIL.isPlaceholder) {
      assert.equal(text.includes(CONTACT_EMAIL.address), false);
    }
    for (const link of CONTACT_LINKS) {
      if (link.isPlaceholder) {
        assert.equal(text.includes(link.value), false);
      } else {
        assert.ok(text.includes(`${link.label}: ${link.value}`));
      }
    }
  });

  test("produces deterministic, cleanly spaced output", () => {
    const first = buildResumePlainText();
    const second = buildResumePlainText();

    assert.equal(first, second);
    assert.equal(first.endsWith("\n"), true);
    assert.equal(first.endsWith("\n\n"), false);
    assert.doesNotMatch(first, /\n{3,}/);
  });

  test("builds safe plain-text resume filenames", () => {
    assert.equal(
      buildResumeTextFilename(PROFILE.name),
      "aulia-rahmania-falah-resume.txt"
    );
    assert.equal(
      buildResumeTextFilename("  Élodie  O'Connor / Dev  "),
      "elodie-o-connor-dev-resume.txt"
    );
    assert.equal(buildResumeTextFilename("***"), "shadowtrace-resume.txt");
  });
});

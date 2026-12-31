import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { ACHIEVEMENTS } from "../src/data/achievements";
import { CONTACT_EMAIL, CONTACT_LINKS } from "../src/data/contact";
import { EXPERIENCES } from "../src/data/experience";
import { PROFILE } from "../src/data/profile";
import { PROJECTS } from "../src/data/projects";
import { SKILL_CATEGORIES } from "../src/data/skills";
import {
  buildResumeJson,
  buildResumeJsonFilename,
  serializeResumeJson,
} from "../src/lib/resumeJson";

describe("JSON Resume export", () => {
  test("derives basics exclusively from verified profile data", () => {
    const resume = buildResumeJson();

    assert.match(resume.$schema, /resume-schema\/v1\.0\.0\/schema\.json$/);
    assert.equal(resume.basics.name, PROFILE.name);
    assert.equal(resume.basics.label, PROFILE.subtitle);
    assert.ok(resume.basics.summary.includes(PROFILE.philosophy));

    if (CONTACT_EMAIL.isPlaceholder) {
      assert.equal("email" in resume.basics, false);
    } else {
      assert.equal(resume.basics.email, CONTACT_EMAIL.address);
    }

    const expectedProfiles = CONTACT_LINKS.filter(
      (link) => !link.isPlaceholder
    );
    assert.equal(resume.basics.profiles.length, expectedProfiles.length);
    for (const profile of resume.basics.profiles) {
      assert.equal(profile.url.startsWith("https://"), true, profile.url);
      assert.ok(profile.network.length > 0);
    }
  });

  test("maps every experience, project, skill, and credential entry", () => {
    const resume = buildResumeJson();

    assert.equal(resume.work.length, EXPERIENCES.length);
    assert.equal(resume.projects.length, PROJECTS.length);
    assert.equal(resume.skills.length, SKILL_CATEGORIES.length);
    assert.equal(resume.certificates.length, ACHIEVEMENTS.length);
    assert.equal(resume.education.length, 1);

    assert.equal(
      resume.education[0]?.institution,
      PROFILE.education.institution
    );
    assert.equal(resume.education[0]?.area, PROFILE.education.program);
    assert.equal(resume.education[0]?.studyType, PROFILE.education.status);

    for (const [index, category] of SKILL_CATEGORIES.entries()) {
      assert.equal(resume.skills[index]?.name, category.title);
      assert.deepEqual(
        resume.skills[index]?.keywords,
        category.skills.map((skill) => skill.name)
      );
    }

    for (const project of resume.projects) {
      if (project.url) {
        assert.equal(project.url.startsWith("https://"), true);
      }
    }
  });

  test("serializes deterministic JSON with a trailing newline", () => {
    const first = serializeResumeJson();
    const second = serializeResumeJson();

    assert.equal(first, second);
    assert.equal(first.endsWith("\n"), true);
    assert.deepEqual(JSON.parse(first), buildResumeJson());
  });

  test("derives a safe .json filename from the owner name", () => {
    assert.equal(
      buildResumeJsonFilename("Aulia Rahmania Falah"),
      "aulia-rahmania-falah-resume.json"
    );
    assert.equal(
      buildResumeJsonFilename("  ../Aulia / Falah!! "),
      "aulia-falah-resume.json"
    );
  });
});

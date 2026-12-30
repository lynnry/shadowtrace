import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { SKILL_CATEGORIES } from "../src/data/skills";
import {
  SKILL_LEVEL_FILTERS,
  countSkillsByLevel,
  filterSkillCategories,
} from "../src/lib/skillsFilter";

describe("skills matrix filters", () => {
  test("exposes stable readiness filters and counts real skill data", () => {
    assert.deepEqual(SKILL_LEVEL_FILTERS, [
      "All",
      "Comfortable",
      "Familiar",
      "Learning",
    ]);

    const counts = countSkillsByLevel(SKILL_CATEGORIES);
    assert.equal(counts.All, 19);
    assert.equal(
      counts.Comfortable + counts.Familiar + counts.Learning,
      counts.All
    );
    assert.equal(counts.Comfortable, 7);
  });

  test("filters by level while omitting categories with no matches", () => {
    const learning = filterSkillCategories(SKILL_CATEGORIES, {
      level: "Learning",
    });
    assert.deepEqual(
      learning.map((category) => category.id),
      ["programming", "cybersecurity"]
    );
    assert.equal(
      learning.every((category) =>
        category.skills.every((skill) => skill.level === "Learning")
      ),
      true
    );
  });

  test("matches skill names, readiness labels, and category metadata", () => {
    assert.deepEqual(
      filterSkillCategories(SKILL_CATEGORIES, { query: "kali linux" }).map(
        (category) => category.id
      ),
      ["cybersecurity"]
    );
    assert.deepEqual(
      filterSkillCategories(SKILL_CATEGORIES, { query: "frontend react" })
        .flatMap((category) => category.skills.map((skill) => skill.name)),
      ["React"]
    );
    assert.deepEqual(
      filterSkillCategories(SKILL_CATEGORIES, { query: "familiar git" })
        .flatMap((category) => category.skills.map((skill) => skill.name)),
      []
    );
    assert.deepEqual(
      filterSkillCategories(SKILL_CATEGORIES, {
        level: "Comfortable",
        query: "figma",
      }),
      []
    );
  });

  test("returns a cloned category shape and empty array for misses", () => {
    const [frontend] = filterSkillCategories(SKILL_CATEGORIES, {
      query: "tailwind",
    });
    assert.ok(frontend);
    assert.equal(frontend.id, "frontend");
    assert.deepEqual(
      frontend.skills.map((skill) => skill.name),
      ["Tailwind CSS"]
    );
    assert.notStrictEqual(
      frontend,
      SKILL_CATEGORIES.find((category) => category.id === "frontend")
    );
    assert.deepEqual(
      filterSkillCategories(SKILL_CATEGORIES, { query: "cobol" }),
      []
    );
  });
});

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { ExperienceItem } from "../src/types/portfolio";
import {
  filterExperiences,
  getExperienceCategoryCounts,
} from "../src/lib/experienceFilter";

function makeExperience(
  overrides: Partial<ExperienceItem> & Pick<ExperienceItem, "id">
): ExperienceItem {
  return {
    position: "Frontend Staff",
    organization: "ITERA",
    date: "Date Pending",
    category: "Frontend",
    description: "Builds responsive interfaces.",
    responsibilities: ["Maintains UI components"],
    skills: ["React", "TypeScript"],
    isDraft: false,
    ...overrides,
  };
}

const FIXTURES: ExperienceItem[] = [
  makeExperience({
    id: "sec",
    position: "Competition Division",
    organization: "RAVEN Cybersecurity Community",
    category: "Cybersecurity",
    description: "Linux labs and CTF practice.",
    responsibilities: ["Triage challenge notes"],
    skills: ["Kali Linux", "Networking"],
  }),
  makeExperience({
    id: "fe",
    position: "Head of Frontend Subdivision",
    organization: "Informatics Goes To Festival",
    category: "Frontend",
    description: "Led frontend architecture for the festival site.",
    skills: ["Next.js", "Tailwind CSS"],
  }),
  makeExperience({
    id: "org",
    position: "Secretary",
    organization: "First Meet Informatika",
    category: "Organization",
    description: "Documentation and event administration.",
    skills: ["Documentation"],
  }),
];

describe("experience ledger filters", () => {
  test("counts every ledger category and keeps zero-count buckets", () => {
    assert.deepEqual(getExperienceCategoryCounts(FIXTURES), {
      All: 3,
      Frontend: 1,
      Leadership: 0,
      Cybersecurity: 1,
      Organization: 1,
    });
    assert.deepEqual(getExperienceCategoryCounts([]), {
      All: 0,
      Frontend: 0,
      Leadership: 0,
      Cybersecurity: 0,
      Organization: 0,
    });
  });

  test("filters by category and returns a new array for empty queries", () => {
    const all = filterExperiences(FIXTURES);
    assert.deepEqual(
      all.map((item) => item.id),
      ["sec", "fe", "org"]
    );
    assert.notStrictEqual(all, FIXTURES);
    assert.deepEqual(
      filterExperiences(FIXTURES, { category: "Cybersecurity" }).map(
        (item) => item.id
      ),
      ["sec"]
    );
    assert.deepEqual(
      filterExperiences(FIXTURES, { category: "Leadership" }),
      []
    );
  });

  test("matches multi-token queries across outcomes, skills, and organizations", () => {
    assert.deepEqual(
      filterExperiences(FIXTURES, { query: "  CTF   linux " }).map(
        (item) => item.id
      ),
      ["sec"]
    );
    assert.deepEqual(
      filterExperiences(FIXTURES, { query: "next js architecture" }).map(
        (item) => item.id
      ),
      ["fe"]
    );
    assert.deepEqual(
      filterExperiences(FIXTURES, { query: "documentation secretary" }).map(
        (item) => item.id
      ),
      ["org"]
    );
    assert.deepEqual(
      filterExperiences(FIXTURES, { query: "frontend raven" }),
      []
    );
  });

  test("combines category and query filters", () => {
    assert.deepEqual(
      filterExperiences(FIXTURES, {
        category: "Frontend",
        query: "festival",
      }).map((item) => item.id),
      ["fe"]
    );
    assert.deepEqual(
      filterExperiences(FIXTURES, {
        category: "Cybersecurity",
        query: "festival",
      }),
      []
    );
  });
});

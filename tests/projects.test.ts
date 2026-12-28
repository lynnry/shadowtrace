import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { ProjectItem } from "../src/types/portfolio";
import {
  filterProjects,
  PROJECT_STATUS_FILTERS,
} from "../src/lib/projects";

function makeProject(
  overrides: Partial<ProjectItem> & Pick<ProjectItem, "id" | "name">
): ProjectItem {
  return {
    tagline: "",
    description: "",
    role: "",
    category: "Frontend",
    techStack: [],
    image: "",
    imageAlt: "",
    repoUrl: null,
    demoUrl: null,
    status: "In Progress",
    highlights: [],
    isDraft: false,
    ...overrides,
  };
}

const FIXTURES: ProjectItem[] = [
  makeProject({
    id: "vibes",
    name: "VibesExplain",
    tagline: "Learning assistant",
    description: "AI-powered study companion",
    category: "AI / Web",
    techStack: ["Next.js", "TypeScript"],
    status: "In Progress",
  }),
  makeProject({
    id: "pocket",
    name: "PocketLedger",
    tagline: "Personal finance dashboard",
    description: "Budget tracking interface with local storage",
    category: "Frontend",
    techStack: ["React", "TypeScript"],
    highlights: ["Accessible charts"],
    status: "Completed",
  }),
  makeProject({
    id: "ctf",
    name: "CTF Notes",
    tagline: "Linux security notebook",
    description: "Capture-the-flag reference notes",
    category: "Cybersecurity",
    techStack: ["Markdown"],
    status: "Draft / Planned",
  }),
];

describe("filterProjects", () => {
  test("exposes a stable status filter list", () => {
    assert.deepEqual(PROJECT_STATUS_FILTERS, [
      "All",
      "In Progress",
      "Completed",
      "Draft / Planned",
    ]);
  });

  test("returns every project when no filters are supplied", () => {
    const result = filterProjects(FIXTURES);
    assert.deepEqual(
      result.map((project) => project.id),
      ["vibes", "pocket", "ctf"]
    );
    assert.notStrictEqual(result, FIXTURES);
  });

  test("filters by category and status independently", () => {
    assert.deepEqual(
      filterProjects(FIXTURES, { category: "Cybersecurity" }).map((p) => p.id),
      ["ctf"]
    );
    assert.deepEqual(
      filterProjects(FIXTURES, { status: "Completed" }).map((p) => p.id),
      ["pocket"]
    );
    assert.deepEqual(
      filterProjects(FIXTURES, {
        category: "Frontend",
        status: "Completed",
      }).map((p) => p.id),
      ["pocket"]
    );
    assert.deepEqual(
      filterProjects(FIXTURES, {
        category: "Cybersecurity",
        status: "Completed",
      }),
      []
    );
  });

  test("matches multi-token queries across fields case-insensitively", () => {
    assert.deepEqual(
      filterProjects(FIXTURES, { query: "  TYPESCRIPT   finance " }).map(
        (p) => p.id
      ),
      ["pocket"]
    );
    assert.deepEqual(
      filterProjects(FIXTURES, { query: "linux ctf" }).map((p) => p.id),
      ["ctf"]
    );
    assert.deepEqual(
      filterProjects(FIXTURES, { query: "accessible charts" }).map((p) => p.id),
      ["pocket"]
    );
    assert.deepEqual(
      filterProjects(FIXTURES, { query: "next.js study" }).map((p) => p.id),
      ["vibes"]
    );
    assert.deepEqual(
      filterProjects(FIXTURES, { query: "does-not-exist" }),
      []
    );
  });
});

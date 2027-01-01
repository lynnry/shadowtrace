import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { ProjectItem } from "../src/types/portfolio";
import {
  buildProjectMarkdown,
  buildProjectSummaryFilename,
} from "../src/lib/projectSummary";

function makeProject(overrides: Partial<ProjectItem> = {}): ProjectItem {
  return {
    id: "vibes",
    name: "VibesExplain",
    tagline: "Learning assistant for students",
    description: "AI-powered study companion for concise explanations.",
    role: "Frontend Developer",
    category: "AI / Web",
    techStack: ["Next.js", "TypeScript"],
    image: "/images/project.jpg",
    imageAlt: "Preview",
    repoUrl: "https://github.com/lynnry/shadowtrace",
    demoUrl: "https://example.com/demo",
    status: "In Progress",
    highlights: ["Streaming explanations", "Keyboard-first UI"],
    isDraft: false,
    ...overrides,
  };
}

describe("project Markdown summary", () => {
  test("renders verified metadata, highlights, stack, and links", () => {
    const markdown = buildProjectMarkdown(makeProject());

    assert.ok(markdown.startsWith("## VibesExplain\n"));
    assert.ok(markdown.includes("> Learning assistant for students"));
    assert.ok(
      markdown.includes(
        "**Status:** In Progress · **Category:** AI / Web · **Role:** Frontend Developer"
      )
    );
    assert.ok(markdown.includes("AI-powered study companion"));
    assert.ok(markdown.includes("### Highlights"));
    assert.ok(markdown.includes("- Streaming explanations"));
    assert.ok(markdown.includes("### Tech Stack"));
    assert.ok(markdown.includes("`Next.js`, `TypeScript`"));
    assert.ok(
      markdown.includes("- Repository: https://github.com/lynnry/shadowtrace")
    );
    assert.ok(markdown.includes("- Demo: https://example.com/demo"));
    assert.equal(markdown.endsWith("\n"), true);
  });

  test("omits optional sections and unsafe or non-HTTPS links", () => {
    const markdown = buildProjectMarkdown(
      makeProject({
        id: "draft",
        name: "CTF Notes",
        tagline: "Linux security notebook",
        description: "Reference notes.",
        role: "Author",
        category: "Cybersecurity",
        techStack: [],
        highlights: [],
        repoUrl: "javascript:alert(1)",
        demoUrl: "mailto:someone@example.com",
        status: "Draft / Planned",
      })
    );

    assert.ok(markdown.includes("## CTF Notes"));
    assert.equal(markdown.includes("### Highlights"), false);
    assert.equal(markdown.includes("### Tech Stack"), false);
    assert.equal(markdown.includes("### Links"), false);
    assert.equal(markdown.includes("javascript:"), false);
    assert.equal(markdown.includes("mailto:"), false);
  });

  test("keeps one link when only one target is safe", () => {
    const markdown = buildProjectMarkdown(
      makeProject({ repoUrl: null, demoUrl: "https://example.com/demo" })
    );
    assert.equal(markdown.includes("### Links"), true);
    assert.equal(markdown.includes("Repository:"), false);
    assert.ok(markdown.includes("- Demo: https://example.com/demo"));
  });

  test("builds safe summary filenames", () => {
    assert.equal(
      buildProjectSummaryFilename({ name: "VibesExplain" }),
      "vibesexplain-summary.md"
    );
    assert.equal(
      buildProjectSummaryFilename({ name: "  CTF / Notes!! " }),
      "ctf-notes-summary.md"
    );
    assert.equal(
      buildProjectSummaryFilename({ name: "???" }),
      "project-summary.md"
    );
  });
});

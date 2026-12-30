import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { AchievementItem } from "../src/types/portfolio";
import {
  ACHIEVEMENT_CATEGORY_FILTERS,
  countAchievementsByCategory,
  filterAchievements,
} from "../src/lib/achievementsFilter";

function makeAchievement(
  overrides: Partial<AchievementItem> & Pick<AchievementItem, "id">
): AchievementItem {
  return {
    title: "Credential Record",
    issuer: "Issuer Pending",
    date: "Pending Upload",
    category: "Cybersecurity",
    description: "Reserved record for verified credentials.",
    previewType: "image",
    previewSrc: "/certificates/certificate-placeholder.svg",
    credentialUrl: null,
    isPlaceholder: true,
    ...overrides,
  };
}

const FIXTURES: AchievementItem[] = [
  makeAchievement({
    id: "sec",
    title: "Linux Defense Workshop",
    issuer: "RAVEN",
    category: "Cybersecurity",
    isPlaceholder: false,
  }),
  makeAchievement({
    id: "fe",
    title: "Frontend Engineering Record",
    issuer: "ITERA",
    category: "Frontend",
  }),
  makeAchievement({
    id: "org",
    title: "Committee Leadership Award",
    issuer: "Kemahasiswaan Expo",
    category: "Organization",
    description: "Event operations certificate pending upload.",
  }),
];

describe("achievement vault filters", () => {
  test("exposes stable categories and counts records per bucket", () => {
    assert.deepEqual(ACHIEVEMENT_CATEGORY_FILTERS, [
      "All",
      "Cybersecurity",
      "Frontend",
      "Academic",
      "Organization",
    ]);
    assert.deepEqual(countAchievementsByCategory(FIXTURES), {
      All: 3,
      Cybersecurity: 1,
      Frontend: 1,
      Academic: 0,
      Organization: 1,
    });
  });

  test("filters by category and query including placeholder state", () => {
    assert.deepEqual(
      filterAchievements(FIXTURES, { category: "Frontend" }).map(
        (item) => item.id
      ),
      ["fe"]
    );
    assert.deepEqual(
      filterAchievements(FIXTURES, { query: "verified linux" }).map(
        (item) => item.id
      ),
      ["sec"]
    );
    assert.deepEqual(
      filterAchievements(FIXTURES, { query: "placeholder frontend" }).map(
        (item) => item.id
      ),
      ["fe"]
    );
    assert.deepEqual(
      filterAchievements(FIXTURES, {
        category: "Organization",
        query: "pending upload",
      }).map((item) => item.id),
      ["org"]
    );
  });

  test("returns a shallow copy for blank queries and empty results for misses", () => {
    const all = filterAchievements(FIXTURES, { query: "   " });
    assert.equal(all.length, FIXTURES.length);
    assert.notStrictEqual(all, FIXTURES);
    assert.deepEqual(
      filterAchievements(FIXTURES, { category: "Academic" }),
      []
    );
    assert.deepEqual(
      filterAchievements(FIXTURES, { query: "blockchain" }),
      []
    );
  });
});

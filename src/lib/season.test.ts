import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fillSeason, seasonLabel } from "./season.ts";

test("season changes on July 1 Pacific, not at New Year", () => {
  assert.equal(seasonLabel(new Date("2026-12-31T12:00:00-08:00")), "2026–27");
  assert.equal(seasonLabel(new Date("2027-01-01T12:00:00-08:00")), "2026–27");
  // 2027-07-01T06:59Z is still June 30 in Pacific (PDT, UTC-7).
  assert.equal(seasonLabel(new Date("2027-07-01T06:59:00Z")), "2026–27");
  assert.equal(seasonLabel(new Date("2027-07-01T07:00:00Z")), "2027–28");
  assert.equal(seasonLabel(new Date("2099-07-01T12:00:00-07:00")), "2099–00");
});

test("fillSeason replaces every {season} in the sponsorship content", () => {
  const content = JSON.parse(readFileSync(new URL("../content/sponsorship.json", import.meta.url), "utf8"));
  const filled = fillSeason(content, new Date("2027-08-01T12:00:00-07:00"));
  assert.equal(filled.hero.title, "Sponsor Our 2027–28 Season");
  assert.match(filled.intro[0], /our 2027–28 season/);
  assert.doesNotMatch(JSON.stringify(filled), /\{season\}/);
});

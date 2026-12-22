import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { Concert, Venue } from "./types.ts";
import { SITE_TIME_ZONE } from "../lib/pacificDate.ts";
import { concertPerformances, parsePerformance, performanceSchedule } from "../lib/performances.ts";

const readJson = (name: string) => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
const concerts: Concert[] = readJson("./concerts.json");
const venues: Record<string, Venue> = readJson("./venues.json");

test("every concert venueId names a venue in venues.json", () => {
  const unknown = concerts
    .filter((c) => c.venueId !== undefined && !(c.venueId in venues))
    .map((c) => `${c.id}: ${c.venueId}`);
  assert.deepEqual(unknown, []);
});

/** UTC offset ("-07:00") that America/Los_Angeles observes at `instant`. */
function pacificOffset(instant: Date): string {
  const name = new Intl.DateTimeFormat("en-US", { timeZone: SITE_TIME_ZONE, timeZoneName: "longOffset" })
    .formatToParts(instant)
    .find((p) => p.type === "timeZoneName")!.value;
  return name.replace("GMT", "");
}

test("every performance is valid, in order, and carries the correct Pacific offset", () => {
  const problems: string[] = [];
  for (const c of concerts) {
    const performances = concertPerformances(c);
    performances.forEach((p, i) => {
      if (i > 0 && p.start <= performances[i - 1].start) problems.push(`${c.id}: ${p.start} is out of order`);
      if (!p.hasTime) return;
      const expected = pacificOffset(new Date(p.start));
      if (!p.start.endsWith(expected)) problems.push(`${c.id}: ${p.start} should use ${expected}`);
    });
  }
  assert.deepEqual(problems, []);
});

test("performance labels and Pacific offsets across DST", () => {
  assert.equal(parsePerformance("2027-04-01T19:00:00-07:00").label, "April 1, 2027 · 7:00 PM");
  assert.equal(parsePerformance("2025-05-10T12:30:00-07:00").label, "May 10, 2025 · 12:30 PM");
  assert.equal(parsePerformance("2026-11-13T09:05:00-08:00").label, "November 13, 2026 · 9:05 AM");
  assert.equal(parsePerformance("2025-01-25").label, "January 25, 2025");
  // DST ended at 2:00 AM on November 1, 2026, so a 4 PM show that day is PST.
  assert.equal(pacificOffset(new Date("2026-11-01T16:00:00-08:00")), "-08:00");
  assert.equal(pacificOffset(new Date("2025-11-01T16:00:00-07:00")), "-07:00");
  assert.throws(() => parsePerformance("2026-11-01T16:00:00Z"));
  assert.throws(() => parsePerformance("April 1, 2027"));
});

test("a multi-date concert renders one line per performance, matching its structured data", () => {
  const pathetique = { id: "pathetique-2027", performances: ["2027-04-01T19:00:00-07:00", "2027-04-03T16:00:00-07:00"] };
  assert.deepEqual(
    concertPerformances(pathetique).map((p) => p.label),
    ["April 1, 2027 · 7:00 PM", "April 3, 2027 · 4:00 PM"],
  );
  assert.deepEqual(performanceSchedule(pathetique), [
    { key: "pathetique-2027-2027-04-01", startDate: "2027-04-01T19:00:00-07:00", endDate: "2027-04-02T04:00:00.000Z" },
    { key: "pathetique-2027-2027-04-03", startDate: "2027-04-03T16:00:00-07:00", endDate: "2027-04-04T01:00:00.000Z" },
  ]);
  assert.deepEqual(performanceSchedule({ id: "chime", performances: ["2025-01-25"] }), [
    { key: "chime-2025-01-25", startDate: "2025-01-25" },
  ]);
  const twoShows = performanceSchedule({ id: "x", performances: ["2026-07-18T14:00:00-07:00", "2026-07-18T19:30:00-07:00"] });
  assert.deepEqual(twoShows.map((s) => s.key), ["x-2026-07-18-1400", "x-2026-07-18-1930"]);
});

test("structured data identities are unique across all performances", () => {
  const keys = concerts.flatMap((c) => performanceSchedule(c).map((s) => s.key));
  assert.equal(new Set(keys).size, keys.length);
});

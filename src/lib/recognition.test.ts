import { test } from "node:test";
import assert from "node:assert/strict";
import { getActiveRecognitions, recognitionExpiration } from "./recognition.ts";
import { pacificDateString, pacificYear } from "./pacificDate.ts";

const entries = [
  { name: "Later", startDate: "2026-10-18" },
  { name: "Earlier", startDate: "2026-10-01" },
];
const names = (now: string) => getActiveRecognitions(entries, new Date(now)).map((e) => e.name);

test("uses the Pacific calendar date, not UTC", () => {
  // 2026-10-01T06:59Z is still Sept 30 in Pacific (PDT, UTC-7).
  assert.equal(pacificDateString(new Date("2026-10-01T06:59:00Z")), "2026-09-30");
  assert.deepEqual(names("2026-10-01T06:59:00Z"), []);
  // 07:00Z is midnight Oct 1 Pacific.
  assert.deepEqual(names("2026-10-01T07:00:00Z"), ["Earlier"]);
});

test("recognition starts on its start date and sorts oldest first", () => {
  assert.deepEqual(names("2026-10-17T12:00:00-07:00"), ["Earlier"]);
  assert.deepEqual(names("2026-10-18T00:00:00-07:00"), ["Earlier", "Later"]);
});

test("recognition expires one year after the start date (exclusive)", () => {
  assert.equal(recognitionExpiration("2026-10-01"), "2027-10-01");
  assert.deepEqual(names("2027-09-30T23:59:00-07:00"), ["Earlier", "Later"]);
  assert.deepEqual(names("2027-10-01T00:00:00-07:00"), ["Later"]);
  assert.deepEqual(names("2027-10-18T00:00:00-07:00"), []);
});

test("rejects malformed and impossible dates", () => {
  assert.throws(() => getActiveRecognitions([{ startDate: "2026-10-1" }]));
  assert.throws(() => getActiveRecognitions([{ startDate: "2026-02-30" }]));
});

test("Pacific year differs from UTC year around New Year", () => {
  assert.equal(pacificYear(new Date("2027-01-01T05:00:00Z")), 2026);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { Concert, Venue } from "./types.ts";

const readJson = (name: string) => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
const concerts: Concert[] = readJson("./concerts.json");
const venues: Record<string, Venue> = readJson("./venues.json");

test("every concert venueId names a venue in venues.json", () => {
  const unknown = concerts
    .filter((c) => c.venueId !== undefined && !(c.venueId in venues))
    .map((c) => `${c.id}: ${c.venueId}`);
  assert.deepEqual(unknown, []);
});

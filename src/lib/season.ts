import { pacificDateString } from "./pacificDate.ts";

/** Month (1-12) whose first day starts a new sponsorship season. */
export const SEASON_START_MONTH = 7;

/** First calendar year of the season in progress, using the Pacific date. */
function seasonStartYear(now: Date): number {
  const [year, month] = pacificDateString(now).split("-").map(Number);
  return month >= SEASON_START_MONTH ? year : year - 1;
}

/** Season label with an en dash, e.g. "2026–27". */
export function seasonLabel(now: Date): string {
  const start = seasonStartYear(now);
  return `${start}–${String(start + 1).slice(-2)}`;
}

/** Replaces every "{season}" in a content object with the season label. */
export function fillSeason<T>(content: T, now: Date): T {
  return JSON.parse(JSON.stringify(content).replaceAll("{season}", seasonLabel(now)));
}

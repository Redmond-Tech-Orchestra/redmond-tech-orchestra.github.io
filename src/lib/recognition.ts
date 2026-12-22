import { pacificDateString } from "./pacificDate.ts";

/** Parses a strict YYYY-MM-DD string, throwing on malformed or impossible dates. */
export function parseRecognitionDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    throw new Error(`Invalid sponsor start date "${value}". Expected YYYY-MM-DD.`);
  }
  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (
    date.getUTCFullYear() !== Number(year) ||
    date.getUTCMonth() !== Number(month) - 1 ||
    date.getUTCDate() !== Number(day)
  ) {
    throw new Error(`Invalid sponsor start date "${value}".`);
  }
  return value;
}

/** First Pacific calendar date on which a recognition starting on `startDate` is no longer shown. */
export function recognitionExpiration(startDate: string): string {
  const date = new Date(`${parseRecognitionDate(startDate)}T00:00:00Z`);
  date.setUTCFullYear(date.getUTCFullYear() + 1);
  return date.toISOString().slice(0, 10);
}

/**
 * Recognition is shown from its start date (inclusive) for one year, using
 * Pacific calendar dates. Results are sorted by start date, oldest first.
 */
export function getActiveRecognitions<T extends { startDate: string }>(
  entries: T[],
  now: Date = new Date(),
): T[] {
  const today = pacificDateString(now);
  return entries
    .filter((entry) => {
      const start = parseRecognitionDate(entry.startDate);
      return start <= today && today < recognitionExpiration(start);
    })
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
}

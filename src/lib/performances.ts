/**
 * Concert performances: the single source for the dates shown on concert cards
 * and the MusicEvent structured data.
 *
 * Each entry in a concert's `performances` is either a start time with its
 * Pacific UTC offset ("2027-04-01T19:00:00-07:00") or a calendar date
 * ("2025-01-25") when no start time is published. The wall-clock fields are
 * read straight from the string, so formatting never depends on the build
 * machine's time zone.
 */
import type { Concert } from "../content/types";

/** Assumed length of a performance, for the structured data endDate. */
export const DEFAULT_DURATION_HOURS = 2;

const PERFORMANCE = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}):00([+-]\d{2}:\d{2}))?$/;

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export type Performance = {
  /** The authored value: an ISO start time with offset, or a YYYY-MM-DD date. */
  start: string;
  /** Pacific calendar date, YYYY-MM-DD. */
  date: string;
  /** Whether `start` includes a time of day. */
  hasTime: boolean;
  /** Visible label, e.g. "April 1, 2027 · 7:00 PM" or "January 25, 2025". */
  label: string;
};

export function parsePerformance(start: string): Performance {
  const m = PERFORMANCE.exec(start);
  if (!m) {
    throw new Error(
      `Invalid performance "${start}": use YYYY-MM-DDTHH:MM:00-07:00 (or -08:00), or YYYY-MM-DD.`,
    );
  }
  const [, year, month, day, hour, minute] = m;
  const date = `${year}-${month}-${day}`;
  let label = `${MONTHS[Number(month) - 1]} ${Number(day)}, ${year}`;
  if (hour !== undefined) {
    const h = Number(hour);
    label += ` · ${h % 12 || 12}:${minute} ${h < 12 ? "AM" : "PM"}`;
  }
  return { start, date, hasTime: hour !== undefined, label };
}

export function concertPerformances(concert: Pick<Concert, "id" | "performances">): Performance[] {
  if (!concert.performances?.length) throw new Error(`Concert "${concert.id}" has no performances.`);
  return concert.performances.map(parsePerformance);
}

/** Instant used to order concerts; a date-only performance counts from Pacific midnight. */
export function performanceInstant(p: Performance): Date {
  return new Date(p.hasTime ? p.start : `${p.date}T00:00:00-08:00`);
}

/** Sort key for a concert: its first performance. */
export function concertStart(concert: Pick<Concert, "id" | "performances">): Date {
  return performanceInstant(concertPerformances(concert)[0]);
}

export type PerformanceSchedule = {
  /** Stable fragment identifying the performance, e.g. "pathetique-2027-2027-04-03". */
  key: string;
  startDate: string;
  endDate?: string;
};

/**
 * One schedule entry per performance for the MusicEvent structured data. The
 * key is the concert id plus the performance date, with the start time added
 * when a concert has two performances on the same date.
 */
export function performanceSchedule(concert: Pick<Concert, "id" | "performances">): PerformanceSchedule[] {
  const performances = concertPerformances(concert);
  return performances.map((p) => {
    const sameDay = performances.filter((other) => other.date === p.date).length > 1;
    const key = `${concert.id}-${p.date}${sameDay && p.hasTime ? `-${p.start.slice(11, 13)}${p.start.slice(14, 16)}` : ""}`;
    if (!p.hasTime) return { key, startDate: p.date };
    const end = new Date(new Date(p.start).getTime() + DEFAULT_DURATION_HOURS * 60 * 60 * 1000);
    return { key, startDate: p.start, endDate: end.toISOString() };
  });
}

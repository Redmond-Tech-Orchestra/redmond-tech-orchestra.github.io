/**
 * Date helpers with explicit Pacific (America/Los_Angeles) semantics.
 *
 * The site is pre-rendered at build time, so anything that depends on "today"
 * is evaluated on the build machine (UTC on GitHub Actions). These helpers pin
 * the calendar date to the orchestra's local timezone instead.
 */
export const SITE_TIME_ZONE = "America/Los_Angeles";

const partsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: SITE_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Calendar date (YYYY-MM-DD) in Pacific time for the given instant. */
export function pacificDateString(instant: Date = new Date()): string {
  const parts = Object.fromEntries(
    partsFormatter.formatToParts(instant).map((p) => [p.type, p.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

/** Calendar year in Pacific time for the given instant. */
export function pacificYear(instant: Date = new Date()): number {
  return Number(pacificDateString(instant).slice(0, 4));
}

/**
 * The "current" instant used for build-time date logic. Set `SITE_BUILD_DATE`
 * (an ISO date or timestamp) to preview how the site renders on another day.
 */
export function buildNow(): Date {
  const override =
    typeof process !== "undefined" ? process.env.SITE_BUILD_DATE : undefined;
  if (!override) return new Date();
  const value = /^\d{4}-\d{2}-\d{2}$/.test(override)
    ? `${override}T12:00:00-08:00`
    : override;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid SITE_BUILD_DATE "${override}".`);
  }
  return date;
}

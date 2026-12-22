import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import type { Concert, ConcertCategory, Venue } from "../content/types";
import venuesData from "../content/venues.json";
import { concertPerformances } from "../lib/performances";

const venues = venuesData as Record<string, Venue>;
const EVENTBRITE_ORGANIZER_URL =
  "https://www.eventbrite.com/o/redmond-tech-orchestra-79403107043";

const CATEGORY_LABEL: Record<ConcertCategory, string> = {
  masterworks: "Masterworks",
  chamber: "Chamber",
  community: "Community",
  session: "Recording Session",
};

function CategoryPill({ category }: { category: ConcertCategory }) {
  return (
    <span className={`category-pill category-pill--${category}`}>
      {CATEGORY_LABEL[category]}
    </span>
  );
}

export { CategoryPill };

type Props = {
  concert: Concert;
  showProgram?: boolean;
  /** Interactive poster, passed from Astro as a hydrated island in the `poster` slot. */
  poster?: ReactNode;
};

export default function ConcertCard({ concert, showProgram = true, poster }: Props) {
  const isPast = concert.status === "past";
  const venue = concert.venueId ? venues[concert.venueId] : undefined;
  const venueDisplay = concert.venue ?? venue?.name ?? "";
  const performances = concertPerformances(concert);
  return (
    <article
      className={
        "concert-item" +
        (isPast ? " past" : "") +
        (concert.category ? " concert-item--" + concert.category : "") +
        " concert-item--" + (concert.posterOrientation ?? "portrait")
      }
      itemScope
      itemType="https://schema.org/MusicEvent"
    >
      <meta itemProp="eventStatus" content="https://schema.org/EventScheduled" />
      <meta
        itemProp="eventAttendanceMode"
        content="https://schema.org/OfflineEventAttendanceMode"
      />
      <div className="details">
        <div className="title-block">
          {concert.category && <CategoryPill category={concert.category} />}
          <h3 itemProp="name">{concert.title}</h3>
          {performances.length > 1 ? (
            <span className="date date--multi">
              {performances.map((p, i) => (
                <time
                  key={p.start}
                  className="date-line"
                  dateTime={p.start}
                  itemProp={i === 0 ? "startDate" : undefined}
                >
                  {p.label}
                </time>
              ))}
            </span>
          ) : (
            <time className="date" dateTime={performances[0].start} itemProp="startDate">
              {performances[0].label}
            </time>
          )}
          <address
            className="venue"
            itemProp="location"
            itemScope
            itemType="https://schema.org/Place"
          >
            <span itemProp="name">{venueDisplay}</span>
            {venue ? (
              <span
                itemProp="address"
                itemScope
                itemType="https://schema.org/PostalAddress"
                style={{ display: "none" }}
              >
                <span itemProp="streetAddress">{venue.streetAddress}</span>
                <span itemProp="addressLocality">{venue.addressLocality}</span>
                <span itemProp="addressRegion">{venue.addressRegion}</span>
                <span itemProp="postalCode">{venue.postalCode}</span>
                <span itemProp="addressCountry">{venue.addressCountry}</span>
              </span>
            ) : (
              <meta itemProp="address" content={venueDisplay} />
            )}
          </address>
        </div>

        <div className="description" itemProp="description">
          <ReactMarkdown
            components={{
              p: (pProps: any) => <span>{pProps.children}</span>,
              a: (aProps: any) => (
                <a href={aProps.href} target="_blank" rel="noopener noreferrer">
                  {aProps.children}
                </a>
              ),
            }}
          >
            {concert.description}
          </ReactMarkdown>
        </div>

        {showProgram && concert.program && concert.program.length > 0 && (
          <div className="repertoire">
            {concert.program.map((entry, i) => (
              <RepertoireRow key={i} composer={entry.composer} pieces={entry.pieces} />
            ))}
          </div>
        )}

        {concert.pricing && <p className="pricing">{concert.pricing}</p>}

        <div className="actions">
          {concert.ticketsUrl && (
            <a
              className="btn"
              href={concert.ticketsUrl}
              target="_blank"
              rel="noopener noreferrer"
              itemProp="offers"
              itemScope
              itemType="https://schema.org/Offer"
            >
              <meta itemProp="url" content={concert.ticketsUrl} />
              <meta
                itemProp="availability"
                content="https://schema.org/InStock"
              />
              Get Tickets
            </a>
          )}
          {!concert.ticketsUrl && concert.status === "upcoming" && (
            <p className="tickets-pending">
              Tickets on sale soon.{" "}
              <a
                href={EVENTBRITE_ORGANIZER_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Follow us on Eventbrite
              </a>{" "}
              to be notified as soon as tickets become available.
            </p>
          )}
          {concert.programUrl && (
            <a className="btn-ghost" href={concert.programUrl} target="_blank" rel="noopener noreferrer">
              View Program
            </a>
          )}
          {concert.recordingsUrl && (
            <a className="btn-ghost" href={concert.recordingsUrl} target="_blank" rel="noopener noreferrer">
              Watch Recordings
            </a>
          )}
        </div>
      </div>

      {concert.poster ? (
        poster
      ) : (
        <div className="poster-placeholder" aria-hidden="true">
          <span>Poster coming soon</span>
        </div>
      )}
    </article>
  );
}

function RepertoireRow({ composer, pieces }: { composer: string; pieces: string[] }) {
  const label = shortComposer(composer);
  return (
    <>
      <div className="composer">{label}</div>
      <div className="pieces">
        {pieces.map((p, i) => (
          <span key={i}>{p}</span>
        ))}
      </div>
    </>
  );
}

export function ConcertProgram({ program }: { program?: Concert["program"] }) {
  if (!program || program.length === 0) return null;
  return (
    <div className="repertoire">
      {program.map((entry, i) => (
        <RepertoireRow key={i} composer={entry.composer} pieces={entry.pieces} />
      ))}
    </div>
  );
}

function shortComposer(name: string): string {
  return name.split("/").map(shortComposerCredit).join("/");
}

function shortComposerCredit(credit: string): string {
  const trimmed = credit.trim();
  const arranger = trimmed.match(/^(arr\.\s*)(.+)$/i);
  if (arranger) return arranger[1] + shortComposerName(arranger[2]);
  return shortComposerName(trimmed);
}

function shortComposerName(name: string): string {
  if (name.includes("&")) {
    return name.split("&").map((part) => shortComposerName(part.trim())).join(" & ");
  }
  if (name.includes(",")) return name;
  const knownTwoWord = ["Lloyd Webber", "Saint-Saëns"];
  for (const k of knownTwoWord) {
    if (name.includes(k)) return k;
  }
  const parts = name.split(" ");
  return parts[parts.length - 1];
}

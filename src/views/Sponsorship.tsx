import PageHero from "../components/PageHero";
import ResponsiveImg from "../components/ResponsiveImg";
import type { ResponsiveImage } from "../lib/responsiveImage";
import { SectionEyebrow } from "../components/SectionEyebrow";
import sponsorship from "../content/sponsorship.json";
import type { SponsorshipContent, SponsorshipImage } from "../content/types";
import { buildNow } from "../lib/pacificDate";
import { fillSeason } from "../lib/season";

// Evaluated at build time; a scheduled daily rebuild keeps this current.
const content = fillSeason(sponsorship as SponsorshipContent, buildNow());

type ImageMap = Record<string, ResponsiveImage>;

function SponsorFigure({ image, images }: { image: SponsorshipImage; images: ImageMap }) {
  return (
    <figure className="sponsor-figure">
      <ResponsiveImg image={images[image.src]} alt={image.alt} />
      {image.caption && <figcaption>{image.caption}</figcaption>}
    </figure>
  );
}

/** `images` holds build-generated images keyed by their JSON path. */
export default function Sponsorship({ images }: { images: ImageMap }) {

  return (
    <>
      <PageHero title={content.hero.title} subtitle={content.hero.subtitle} />

      <section className="block" style={{ paddingTop: 0, paddingBottom: 0, marginTop: "-1rem" }}>
        <div className="container" style={{ display: "flex", justifyContent: "center" }}>
          <a
            className="btn btn-ghost"
            href="/sponsorship-proposal.pdf"
            download
            target="_blank"
            rel="noopener noreferrer"
          >
            Download proposal (PDF)
          </a>
        </div>
      </section>

      <section className="block">
        <div className="container" style={{ maxWidth: 820 }}>
          {content.intro.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
          {content.introImage && <SponsorFigure image={content.introImage} images={images} />}
        </div>
      </section>

      <section className="block">
        <div className="container">
          <SectionEyebrow>{content.audience.heading}</SectionEyebrow>
          <p style={{ maxWidth: 820 }}>{content.audience.lead}</p>
          <ul className="highlights">
            {content.audience.segments.map((segment) => (
              <li className="highlight-card" key={segment.title}>
                <h3>{segment.title}</h3>
                <p style={{ margin: 0 }}>{segment.body}</p>
              </li>
            ))}
          </ul>
          <p className="mt-2" style={{ maxWidth: 820, marginLeft: "auto", marginRight: "auto" }}>
            {content.audience.footnote}
          </p>
          {content.audience.image && (
            <div style={{ maxWidth: 820, margin: "0 auto" }}>
              <SponsorFigure image={content.audience.image} images={images} />
            </div>
          )}
        </div>
      </section>

      {content.rationaleGroups.map((group) => (
        <section className="block" key={group.title}>
          <div className="container">
            <SectionEyebrow>{group.title}</SectionEyebrow>
            <div style={{ maxWidth: 820, margin: "0 auto" }}>
              {group.body.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
            <ul className="highlights">
              {group.highlights.map((h) => (
                <li className="highlight-card" key={h.title}>
                  <h3>{h.title}</h3>
                  <p style={{ margin: 0 }}>{h.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <section className="block">
        <div className="container" style={{ maxWidth: 820 }}>
          <SectionEyebrow>{content.packages.heading}</SectionEyebrow>
          {content.packages.image && <SponsorFigure image={content.packages.image} images={images} />}
          <p>{content.packages.body}</p>
          <p style={{ textAlign: "center" }}>
            <a href={content.packages.buttonTo} className="btn">{content.packages.buttonLabel}</a>
          </p>
        </div>
      </section>

      <section className="block">
        <div className="container" style={{ maxWidth: 820 }}>
          <SectionEyebrow>{content.contact.heading}</SectionEyebrow>
          {content.contact.image && <SponsorFigure image={content.contact.image} images={images} />}
          <p>{content.contact.body}</p>
          <p style={{ textAlign: "center" }}>
            <a href="/contact?topic=Sponsorship" className="btn">Use the contact form</a>
          </p>
        </div>
      </section>
    </>
  );
}

import PageHero from "../components/PageHero";
import { SectionEyebrow } from "../components/SectionEyebrow";
import about from "../content/about.json";
import site from "../content/site.json";
import ResponsiveImg from "../components/ResponsiveImg";
import type { ResponsiveImage } from "../lib/responsiveImage";

type Props = {
  heroImage: ResponsiveImage;
  storyImage: ResponsiveImage;
  /** Build-generated images keyed by their JSON path. */
  images: Record<string, ResponsiveImage>;
};

export default function About({ heroImage, storyImage, images }: Props) {
  return (
    <>
      <PageHero title="About" image={heroImage} />
      <section className="block">
        <div className="container">
          <SectionEyebrow>Our Story</SectionEyebrow>
          <div className="about-grid">
            <div>
              {about.intro.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
              <div className="mt-2">
                <a href="/concerts" className="btn">
                  View Upcoming Concerts
                </a>
              </div>
            </div>
            <div>
              <ResponsiveImg image={storyImage} alt="Moomie, an RTO musician." />
            </div>
          </div>
        </div>
      </section>

      <section className="block">
        <div className="container">
          <SectionEyebrow>What sets us apart</SectionEyebrow>
          <ul className="highlights">
            {about.highlights.map((h) => (
              <li className="highlight-card" key={h.title}>
                <h3>{h.title}</h3>
                <p style={{ margin: 0 }}>{h.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="block">
        <div className="container">
          <SectionEyebrow>Meet the Team</SectionEyebrow>
          <div className="team-grid">
            {about.team.map((member) => (
              <article className="team-card" key={member.name}>
                {"image" in member && member.image && (
                  <ResponsiveImg className="team-photo" image={images[member.image]} alt={member.name} />
                )}
                <h3>{member.name}</h3>
                <div className="team-role">{member.role}</div>
                <p>{member.bio}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="block">
        <div className="container">
          <SectionEyebrow>Meet the Members</SectionEyebrow>
          <div className="quote-grid">
            {about.memberQuotes.map((q) => (
              <figure className="quote-card" key={q.name}>
                <blockquote>{q.quote}</blockquote>
                <figcaption>
                  {"image" in q && q.image && (
                    <ResponsiveImg className="member-photo" image={images[q.image]} alt="" />
                  )}
                  <span className="quote-card__byline">
                    <strong>{q.name}</strong>
                    <span>{q.instrument}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
      <section className="block">
        <div className="container">
          <SectionEyebrow>Governance</SectionEyebrow>
          <p>
            Redmond Tech Orchestra is a 501(c)(3) nonprofit organization. We are committed to
            transparency and accountability in our operations.
          </p>
          <div className="mt-2">
            <a
              href={site.bylawsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost"
            >
              View our Bylaws (PDF)
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

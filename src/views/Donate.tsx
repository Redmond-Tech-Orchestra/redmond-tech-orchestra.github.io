import PageHero from "../components/PageHero";
import site from "../content/site.json";
import { buildNow } from "../lib/pacificDate";
import { seasonLabel } from "../lib/season";

// Evaluated at build time; a scheduled daily rebuild keeps this current.
const season = seasonLabel(buildNow());

export default function Donate() {
  return (
    <>
      <PageHero title="Support our growth" />
      <section className="block">
        <div className="container" style={{ maxWidth: 720 }}>
          <p>
            Donations help us pay for venues, sheet music rentals, instrument repairs, and the
            other quietly expensive things that go into putting on a concert. They're how we keep
            tickets free or low-cost.
          </p>
          <p>
            RTO is a registered 501(c)(3) nonprofit organization. Donations are tax-deductible to the full
            extent of the law. You can view our <a href={site.bylawsUrl} target="_blank" rel="noopener noreferrer">Bylaws here</a>.
          </p>
          <p>
            Interested in sponsoring as a business?{" "}
            <a href="/become-a-sponsor">Sponsor our {season} season</a>{" "}
            or <a href="/contact?topic=Sponsorship">reach out via our contact form</a>.
          </p>
          <div className="mt-2">
            <a className="btn btn-gold" href={site.donateUrl} target="_blank" rel="noopener noreferrer">
              Donate via PayPal
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

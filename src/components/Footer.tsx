import site from "../content/site.json";
import { buildNow, pacificYear } from "../lib/pacificDate";
import { InstagramIcon, FacebookIcon, YouTubeIcon, TikTokIcon, EventbriteIcon } from "./Icons";

const socialLinks = [
  { key: "eventbrite", label: "Eventbrite", url: site.social.eventbrite, Icon: EventbriteIcon },
  { key: "instagram", label: "Instagram", url: site.social.instagram, Icon: InstagramIcon },
  { key: "facebook", label: "Facebook", url: site.social.facebook, Icon: FacebookIcon },
  { key: "youtube", label: "YouTube", url: site.social.youtube, Icon: YouTubeIcon },
  { key: "tiktok", label: "TikTok", url: site.social.tiktok, Icon: TikTokIcon },
] as const;

export default function Footer() {
  const year = pacificYear(buildNow());
  return (
    <footer className="site-footer">
      <div className="container">
        <div>
          <h4>{site.orgName}</h4>
          <p style={{ margin: 0 }}>A community orchestra in Redmond, WA.</p>
        </div>
        <nav aria-label="Footer">
          <h4>Links</h4>
          <ul className="links">
            <li><a href="/contact">Contact</a></li>
            <li><a href="/donate">Donate</a></li>
            <li>
              <a href={site.bylawsUrl} target="_blank" rel="noopener noreferrer">
                Bylaws
              </a>
            </li>
          </ul>
        </nav>
        <nav aria-label="Social media">
          <h4>Follow</h4>
          <ul className="social-links">
            {socialLinks.map(({ key, label, url, Icon }) =>
              url ? (
                <li key={key}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                  >
                    <Icon />
                  </a>
                </li>
              ) : null
            )}
          </ul>
        </nav>
        <div className="legal">
          &copy; {site.foundingYear}&ndash;{year} {site.orgName} &middot; {site.nonprofitNote}
        </div>
      </div>
    </footer>
  );
}

# Redmond Tech Orchestra — Website

The official site for the Redmond Tech Orchestra, deployed to
[redmondtechorchestra.org](https://redmondtechorchestra.org) via GitHub Pages.

For how the website fits into the broader orchestra infrastructure (preview
environment, server, deploy flows, request diagrams), see the
[infra repo](https://github.com/Redmond-Tech-Orchestra/infra).

## Stack

- **Astro (static output) + TypeScript**: every public page is pre-rendered to its own HTML file
  (`/about` → `dist/about.html`) with its title, description, canonical URL, and Open Graph/Twitter
  tags in the initial HTML. GitHub Pages serves each URL directly with HTTP 200, and unknown URLs get
  `dist/404.html` with a real HTTP 404. Canonical URLs have no trailing slash (`/about`, not
  `/about/`). Because GitHub Pages can't send a 301, the build also emits a small stub at
  `dist/<route>/index.html` for each non-home page. GitHub Pages serves it at `/about/`, and it
  points `rel="canonical"` at `/about` and immediately redirects there (meta refresh plus
  `location.replace`, keeping any query string and hash). Internal links and the sitemap always use
  the no-slash form, and unknown paths return 404 with or without a trailing slash.
- **React islands**: React is only shipped to the browser for interactive pieces (the contact form,
  the concert poster lightbox, and the community photo carousel). Other React components render to
  static HTML at build time.
- **Plain CSS** — single stylesheet at [src/styles.css](src/styles.css). No Tailwind, no CSS-in-JS, no preprocessor

## Two systems: content vs. presentation

The site is intentionally split so a non-developer (or an AI helper) can update either side without touching the other.

### 1. Content layer — [src/content/](src/content/)

All site copy and data lives in JSON files. Edit these to update the website without touching any React code:

| File | What it controls |
| --- | --- |
| [`site.json`](src/content/site.json) | Org name, tagline, nav links, donate URL, social links, footer copy |
| [`about.json`](src/content/about.json) | About page intro paragraphs and "highlights" cards |
| [`concerts.json`](src/content/concerts.json) | All concerts (upcoming + past) with performance times, venue, program, ticket/recording links |
| [`venues.json`](src/content/venues.json) | Venue names and addresses, keyed by the `venueId` that concerts use |
| [`sponsors.json`](src/content/sponsors.json) | Sponsor recognition, names displayed as logo captions, and sponsorship packages |
| [`sponsorship.json`](src/content/sponsorship.json) | Sponsorship proposal (`/become-a-sponsor`) focuses on why to sponsor. Packages and prices are only in `sponsors.json` for parity. `{season}` becomes the current season, e.g. "2026–27" |

The shape of each JSON file is described in [src/content/types.ts](src/content/types.ts).

The footer's Follow section includes Eventbrite, Instagram, Facebook, YouTube, and
TikTok. Update their URLs in `site.json` under `social`; set a URL to `null`
to hide that link.

To add a new concert, append an entry to `concerts.json`. To move a concert to the past, change its `status` from `"upcoming"` to `"past"`. Use `"status": "tentative"` for a concert that is planned but not public yet: it stays in `concerts.json` (so Moomie can track it) but is hidden from the site until it changes to `"upcoming"`.

List every show of a concert in `performances`, in order. Each entry is a start time in Pacific time with its UTC
offset (`-07:00` during daylight saving time, `-08:00` otherwise), or just a date when no start time is published:

```json
"performances": ["2027-04-01T19:00:00-07:00", "2027-04-03T16:00:00-07:00"]
```

The site formats these as the visible date lines ("April 1, 2027 · 7:00 PM") and emits one MusicEvent per performance
in the page's structured data, with a default 2-hour `endDate`. Set `venueId` to a key in `venues.json`. `npm test`
fails on an unknown `venueId`, a malformed or out-of-order performance, or a UTC offset that doesn't match Pacific
time on that date.

To add a new page, create `src/pages/<name>.astro` using `BaseLayout` (pass its title, description, and
`path`), and add the path to `PUBLIC_ROUTES` in [src/lib/site.ts](src/lib/site.ts) so it appears in the sitemap.
To rename a page, also add its old address to `MOVED_ROUTES` in the same file so existing links are forwarded.

### Date-dependent content

Because pages are pre-rendered, anything based on "today" is evaluated when the site is built, using the
**Pacific (America/Los_Angeles) calendar date**:

- Sponsor and individual donor recognition in `sponsors.json` is shown from its `startDate` (inclusive)
  until the same date one year later (exclusive).
- The footer copyright year.
- Update PDF name to be neutral so only replace `public/sponsorship-proposal.pdf` in place when its content changes.

The production workflow rebuilds and redeploys daily just after midnight Pacific (see Deployment) so
these stay current. To preview another day locally, set `SITE_BUILD_DATE`, for example
`SITE_BUILD_DATE=2027-10-05 npm run build`.

### Images

Display images (posters, heroes, photos, logos) live in [src/assets/img/](src/assets/img/). JSON content
still refers to them by their site path, for example `"poster": "/img/concerts/my-poster.jpg"` maps to
`src/assets/img/concerts/my-poster.jpg`. At build time Astro generates resized WebP versions with
`srcset`/`sizes` and intrinsic dimensions (see the presets in [src/lib/images.ts](src/lib/images.ts)),
so phones and desktops download appropriately sized files. Concert cards load a small poster thumbnail;
the full-size original is only requested when the lightbox opens.

- To add an image, put the file under `src/assets/img/` and reference it from JSON with its `/img/...`
  path. A path that doesn't match a file fails the build.
- SVG logos and anything meant to be linked or downloaded directly (PDF programs, the bylaws) stay in
  `public/` and keep their exact URLs.

### Concerts year strip music

The Concerts page opens with a "jump to year" strip drawn as a short staff: each year is a boxed rehearsal
mark over one measure of music. The music is engraved from MNX (the W3C JSON music notation format) by
Viritura's published score engine ([`@viritura/score-engine`](https://www.npmjs.com/package/@viritura/score-engine),
pinned as a dev dependency) and committed as SVG:

| Path | What it is |
| --- | --- |
| [`tools/year-nav-engraver/scores/<year>.mnx`](tools/year-nav-engraver/scores/) | Source music for each year (one short excerpt) |
| [`tools/year-nav-engraver/engrave.mjs`](tools/year-nav-engraver/engrave.mjs) | Script that engraves every score |
| [`src/assets/year-nav/`](src/assets/year-nav/) | Generated `<year>.svg` files plus `clef.svg`; don't edit by hand |

After adding or changing a score, run `npm run engrave:year-nav` and commit the MNX and SVG together. A year
without a score shows an empty measure. Write excerpts in treble clef and C major (`"fifths": 0`) so every
sharp and flat prints as an accidental, because the strip doesn't show clefs after the first or key
signatures.

### 2. Presentation layer — [src/components/](src/components/), [src/views/](src/views/), and [src/pages/](src/pages/)

Astro pages and React components that read from the content layer and render the site. Styling lives in a single global stylesheet, [src/styles.css](src/styles.css), using CSS custom properties for theming (see the `:root` block).

```
src/
  layouts/
    BaseLayout.astro     # <head> metadata, header, footer
  pages/                 # one file per URL (Astro file-based routing)
    index.astro          # /
    concerts.astro       # /concerts
    community.astro      # /community
    sponsors.astro       # /sponsors
    become-a-sponsor.astro # /become-a-sponsor
    about.astro          # /about
    contact.astro        # /contact (Formspree-powered form, React island)
    donate.astro         # /donate
    404.astro            # real 404 page for unknown URLs
    sitemap.xml.ts       # /sitemap.xml, generated from src/lib/site.ts
  views/                 # page bodies written as React components (rendered to static HTML)
  components/
    Header.astro         # site nav (tiny inline script for the mobile menu)
    Footer.tsx           # footer
    PageHero.tsx         # page-title banner
    ConcertCard.tsx      # one concert in the listing
    PosterLightbox.tsx   # poster thumbnail + full-size lightbox (island)
    ConcertEntry.astro   # ConcertCard + build-generated poster images
    ResponsiveImg.tsx    # <img> with build-generated srcset/sizes
    CommunityPhotos.tsx  # community carousel (island)
  assets/img/            # display images, optimized at build time
  lib/
    site.ts              # site origin + list of public routes (used for the sitemap)
    images.ts            # JSON image path -> responsive image (presets per layout)
    pacificDate.ts       # build-time "today" in America/Los_Angeles
    recognition.ts       # sponsor/donor recognition windows (+ tests)
    season.ts            # sponsorship season label (+ tests)
  styles.css             # all styles
```

## Local development

Requires Node.js 22.23.4+ (CI uses Node 24).

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # unit tests for date/recognition logic
npm run build    # type-checks (astro check) and produces ./dist
npm run preview  # preview the production build locally
```

## Deployment

### Production

Pushing to `main` triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml),
which builds the site and publishes it to GitHub Pages. The same workflow also runs on a daily
schedule (08:10 UTC, just after midnight Pacific) so date-dependent content is rebuilt. GitHub disables
scheduled workflows in public repositories after 60 days without repository activity; if that happens,
re-enable it from the Actions tab. The custom domain
`redmondtechorchestra.org` is configured via [`public/CNAME`](public/CNAME).

In the repo settings, set **Pages → Build and deployment → Source** to **GitHub Actions**.

### PR previews

Opening or updating a pull request triggers
[`.github/workflows/preview.yml`](.github/workflows/preview.yml). The workflow
builds the site and rsyncs it over SSH to `/var/www/preview/` on the orchestra
server, where nginx serves it at
[preview.redmondtechorchestra.org](https://preview.redmondtechorchestra.org).
A sticky comment is posted on the PR with the URL.

The preview environment is **shared** — the most recent PR push wins. The site
is served with `X-Robots-Tag: noindex` and a `Disallow: /` robots.txt so
search engines never index it. Server-side configuration (nginx vhost, TLS,
firewall) lives in the [infra repo](https://github.com/Redmond-Tech-Orchestra/infra).

To match GitHub Pages, the preview server must resolve extensionless URLs to their generated
`.html` file and return the generated 404 page for unknown URLs, for example
`try_files $uri $uri.html $uri/ =404;` with `error_page 404 /404.html;`. With that order, `/about`
serves `about.html` and `/about/` serves the `about/index.html` redirect stub, the same as GitHub
Pages. A single-page-app fallback to
`/index.html` would serve the home page at every route.

Required GitHub Actions secrets for the preview workflow:

| Secret | Purpose |
| --- | --- |
| `SSH_HOST` | hostname of the preview server (currently `schemes.me`) |
| `SSH_USER` | SSH user (currently `peter`) |
| `SSH_PRIVATE_KEY` | private half of a deploy key whose public half lives in the server's `~/.ssh/authorized_keys` |

## Telling an AI to update the site

Because content and presentation are separated, you can give an AI assistant narrowly-scoped instructions:

- **Content edits** ("add a new concert", "fix a typo on the about page", "update the next concert's date") → restrict the AI to `src/content/*.json`.
- **Styling / layout edits** ("make the hero darker", "stack the concert cards differently on mobile") → restrict the AI to `src/styles.css` and `src/components/`.

Each side has a clear contract via [`src/content/types.ts`](src/content/types.ts), so changes to one don't accidentally break the other.

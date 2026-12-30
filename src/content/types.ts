export type ProgramEntry = {
  composer: string;
  pieces: string[];
};

export type Venue = {
  name: string;
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
  postalCode: string;
  addressCountry: string;
};

export type ConcertCategory = "masterworks" | "chamber" | "community" | "session";

export type Concert = {
  id: string;
  title: string;
  /**
   * One entry per performance, in order: an ISO start time with its Pacific
   * offset ("2027-04-01T19:00:00-07:00"), or a date ("2025-01-25") when no start
   * time is published. Drives the visible dates and the event structured data.
   */
  performances: string[];
  venue?: string;         // optional override; otherwise derived from venues[venueId].name
  venueId?: string;       // key into venues.json
  status: "upcoming" | "past" | "tentative";  // tentative = planned but not public; hidden from the site
  category?: ConcertCategory;  // defaults to "masterworks"
  description: string;
  poster?: string;        // display image path, e.g. "/img/concerts/x.jpg" (file lives in src/assets/img/concerts/)
  posterOrientation?: "portrait" | "landscape" | "square";  // defaults to "portrait"
  ticketsUrl?: string;
  pricing?: string;
  recordingsUrl?: string;
  programUrl?: string;
  program?: ProgramEntry[];
};

export type SiteContent = {
  orgName: string;
  shortName: string;
  tagline: string;
  foundingYear: number;
  nonprofitNote: string;
  donateUrl: string;
  bylawsUrl: string;
  social: {
    youtube: string | null;
    instagram: string | null;
    facebook: string | null;
    tiktok: string | null;
    eventbrite: string | null;
  };
  nav: { label: string; to: string }[];
};

export type AboutContent = {
  intro: string[];
  highlights: { title: string; body: string }[];
};

export type SponsorshipTier = {
  name: string;
  price: string;
  benefits: string[];
};

export type SponsorshipRationaleGroup = {
  title: string;
  body: string[];
  highlights: { title: string; body: string }[];
};

export type SponsorshipImage = {
  src: string;
  alt: string;
  caption?: string;
  /** Drops the border, for art that fades into the page. */
  frameless?: boolean;
};

export type Sponsor = {
  name: string;
  logo: string;
  startDate: string;
  url?: string;
};

export type IndividualDonor = {
  name: string;
  startDate: string;
};

export type CommunityStat = {
  number: string;
  label: string;
};

export type CommunityContent = {
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    image: { src: string; alt: string };
  };
  tagline: string;
  intro: string[];
  stats: {
    heading: string;
    subheading: string;
    items: CommunityStat[];
  };
  photos: { src: string; alt: string }[];
  testimonial: {
    quote: string;
    author: string;
    affiliation: string;
  };
  cta: {
    heading: string;
    body: string;
    buttonLabel: string;
    buttonTo: string;
  };
};

export type AudienceFeedbackContent = {
  heading: string;
  /** Each question's answers run from strongest to weakest and total 100 percent. */
  questions: {
    title: string;
    summary: string;
    answers: { label: string; percent: number }[];
  }[];
  source: string;
};

export type SponsorshipContent = {
  hero: { title: string; subtitle: string };
  tagline: string;
  intro: string[];
  introImage?: SponsorshipImage;
  audience: {
    heading: string;
    lead: string;
    segments: { title: string; body: string }[];
    footnote: string;
    feedback: AudienceFeedbackContent;
  };
  rationaleGroups: SponsorshipRationaleGroup[];
  packages: {
    heading: string;
    body: string;
    buttonLabel: string;
    buttonTo: string;
    image?: SponsorshipImage;
  };
  contact: { heading: string; body: string; image?: SponsorshipImage };
};

export type SponsorsContent = {
  hero: {
    eyebrow: string;
    subtitle: string;
    image: { src: string; alt: string };
  };
  intro: {
    lead: string;
    body: string;
  };
  sponsors: {
    principalPatrons: Sponsor[];
    partners: Sponsor[];
    supporters: Sponsor[];
    inKindPartners: Sponsor[];
    recognition: {
      individualDonors: {
        heading: string;
        donors: IndividualDonor[];
      };
      corporateMatchingGifts: {
        heading: string;
        companies: string[];
      };
    };
  };
  whySponsor: {
    tagline: string;
    lead: {
      emphasis: string;
      body: string;
    };
    points: {
      emphasis: string;
      body: string;
    }[];
    contact: {
      hero: {
        heading: string;
      };
      buttonLabel: string;
      buttonTo: string;
      becomeASponsorLabel: string;
      emailtext: string;
    };
  };
  annualPackages: {
    heading: string;
    tiers: SponsorshipTier[];
  };
  perConcertPackages: {
    heading: string;
    tiers: SponsorshipTier[];
  };
  inKind: { heading: string; body: string };
};

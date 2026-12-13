// Insights written in code (custom layout and animated figures), shown alongside the ones from the admin panel.
// These work even when the database is unavailable.

export interface StaticPost {
  slug: string;
  /** Series kicker shown above every title, e.g. "GTM Uncovered #1". */
  series?: string;
  tag: string;
  readTime: string;
  publishDate: string;
  title: string;
  subtitle: string;
  excerpt: string;
  imageUrl: string;
  authors: { name: string; role: string; avatar: string }[];
}

export const STATIC_POSTS: StaticPost[] = [
  {
    slug: "the-one-dollar-robot",
    series: "America to India #1",
    tag: "AMERICA TO INDIA",
    readTime: "9 min read",
    publishDate: "December 13, 2026",
    title: "What a 167-page AI letter taught me about 2027, and the $1 robot",
    subtitle:
      "What I learned reading the letter of a fund that turned $1 into $16.51, lost two-thirds in a month, and still says the market has AI backwards.",
    excerpt:
      "Eight lessons from Situational Awareness LP's fifth letter, from three years of AI progress in 2027 to a robot that works for $1 an hour, and what each one means for India.",
    imageUrl: "/insights/a2i-01/cover.webp",
    authors: [{ name: "Fawaaz Sheriff", role: "America to India", avatar: "" }],
  },
  {
    slug: "spyne-integration-toll",
    series: "GTM Uncovered #1",
    tag: "GTM UNCOVERED",
    readTime: "7 min read",
    publishDate: "December 7, 2026",
    title: "How a Gurugram startup won 1,200 American car dealers in 15 months, with 12 salespeople",
    subtitle:
      "Six to nine months of plumbing into dealer software came before the first big sale. I call it the integration toll.",
    excerpt:
      "How Spyne won US car dealers: six to nine months of integration work did more for its growth than any sales hire, and its AI agent is now paying that toll a second time.",
    imageUrl: "/insights/spyne/cover.webp",
    authors: [{ name: "Fawaaz Sheriff", role: "GTM Uncovered", avatar: "" }],
  },
];

export const staticPost = (slug: string) => STATIC_POSTS.find((p) => p.slug === slug);

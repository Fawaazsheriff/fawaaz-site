// Insights written in code (custom layout and animated figures), shown alongside the ones from the admin panel.
// These work even when the database is unavailable.

export interface StaticPost {
  slug: string;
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
    slug: "spyne-integration-toll",
    tag: "GTM UNCOVERED",
    readTime: "7 min read",
    publishDate: "December 7, 2026",
    title: "GTM Uncovered #1: Spyne and the Integration Toll",
    subtitle:
      "A husband-and-wife team from Gurugram went from photographing hotel rooms to selling AI to 1,200+ American car dealers. The hard part wasn't the AI.",
    excerpt:
      "How Spyne won US car dealers: six to nine months of integration work did more for its growth than any sales hire, and its AI agent is now paying that toll a second time.",
    imageUrl: "/insights/spyne/cover.webp",
    authors: [{ name: "Fawaaz Sheriff", role: "GTM Uncovered", avatar: "" }],
  },
];

export const staticPost = (slug: string) => STATIC_POSTS.find((p) => p.slug === slug);

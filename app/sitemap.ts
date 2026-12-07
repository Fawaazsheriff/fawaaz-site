import type { MetadataRoute } from "next";

const BASE = "https://fawaazsheriff.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/company", "/insights", "/videos", "/insights/spyne-integration-toll"].map((path) => ({
    url: `${BASE}${path}`,
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.7,
  }));
}

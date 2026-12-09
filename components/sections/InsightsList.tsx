import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import Insight from "@/lib/models/Insight";
import SiteSettings from "@/lib/models/SiteSettings";
import { sentenceCase } from "@/lib/format";
import { STATIC_POSTS } from "@/lib/posts";

const MAX_ITEMS = 6;

type InsightItem = {
  _id?: string;
  slug: string;
  series?: string;
  tag?: string;
  title: string;
  publishDate?: string;
  imageUrl?: string;
  authors?: { name: string }[];
};

// "November 11, 2025" -> "11.11.2025"; leaves anything unparseable as written.
function formatDate(raw?: string) {
  if (!raw) return "";
  const t = Date.parse(raw);
  if (Number.isNaN(t)) return raw;
  const d = new Date(t);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getMonth() + 1)}.${p(d.getDate())}.${d.getFullYear()}`;
}

const Arrow = () => (
  <svg
    className="relative top-[1px] mr-[22px] lg:mr-[28px] h-auto w-[52px] lg:w-[68px] shrink-0 transition-transform duration-200 ease-in-out group-hover:translate-x-[4px]"
    width="48"
    height="13"
    viewBox="0 0 48 13"
    fill="none"
    aria-hidden="true"
  >
    <path d="M0 6.5H47M47 6.5L41.5 1M47 6.5L41.5 12" stroke="currentColor" />
  </svg>
);

async function getInsights(): Promise<InsightItem[]> {
  try {
    await connectDB();
    const settings = await SiteSettings.findOne({ key: "main" }).lean<{ homeInsightSlugs?: unknown[] }>();
    const pinned = Array.from(
      new Set(
        (Array.isArray(settings?.homeInsightSlugs) ? settings!.homeInsightSlugs : [])
          .filter((s): s is string => typeof s === "string" && s.trim() !== "")
          .map((s) => s.trim())
      )
    ).slice(0, MAX_ITEMS);

    const pinnedDocs = pinned.length ? await Insight.find({ slug: { $in: pinned } }).lean<InsightItem[]>() : [];
    const bySlug = new Map(pinnedDocs.map((d) => [d.slug, d]));
    const ordered = pinned.map((s) => bySlug.get(s)).filter((d): d is InsightItem => Boolean(d));

    const rest = await Insight.find({ slug: { $nin: ordered.map((d) => d.slug) } })
      .sort({ createdAt: -1 })
      .limit(MAX_ITEMS - ordered.length)
      .lean();

    return JSON.parse(JSON.stringify([...ordered, ...rest]));
  } catch {
    return [];
  }
}

export async function InsightsList() {
  const fromDb = await getInsights();
  const fixed = STATIC_POSTS as unknown as InsightItem[];
  const items = [...fixed, ...fromDb.filter((d) => !fixed.some((f) => f.slug === d.slug))].slice(0, MAX_ITEMS);

  return (
    <section id="insights" className="relative w-full bg-white scroll-mt-24">
      {/* Faint column guides, aligned to the content edges */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:block">
        <div className="mx-auto h-full max-w-[1200px] px-12">
          <div className="grid h-full grid-cols-4 border-r border-grid">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-full border-l border-grid" />
            ))}
          </div>
        </div>
      </div>

      <div className="relative max-w-[1200px] mx-auto px-6 lg:px-12 pt-20 md:pt-28 pb-20 md:pb-28">
        <h2 className="pb-7 md:pb-9 text-[36px] md:text-[48px] leading-[1.1] font-normal tracking-[-0.02em] text-[#1C1D20]">Insights</h2>

        {items.length === 0 ? (
          <div className="border-t border-[#cfcfcf] py-14">
            <p className="max-w-[46ch] text-[18px] leading-[1.6] text-[#444]">
              New research is published here first. The first pieces are being written now.
            </p>
            <a
              href="https://www.linkedin.com/in/fawaazsheriff/"
              className="group mt-8 inline-flex items-center text-[13px] text-[#1C1D20]"
            >
              <Arrow />
              Follow along on LinkedIn
            </a>
          </div>
        ) : (
          <ul className="border-b border-[#1C1D20]">
            {items.map((item) => {
              const byline = (item.authors || []).map((a) => a.name).filter(Boolean).join(", ") || sentenceCase(item.tag);
              return (
                <li key={item._id || item.slug} className="border-t border-[#1C1D20]">
                  <Link
                    href={`/insights/${item.slug}`}
                    className="group block py-5 md:py-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3847FF]"
                  >
                    <article className="md:grid md:grid-cols-[minmax(0,28.5fr)_minmax(0,12.5fr)_minmax(0,59fr)]">
                      <div className="md:col-start-1 relative overflow-hidden aspect-video md:self-start bg-[#eceeef]">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl.replace(/([?&])w=\d+/, "$1w=640")}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="insight-hatch h-full w-full flex items-end p-4">
                            <span className=" text-[12px] text-[#3d3f45]">{sentenceCase(item.tag)}</span>
                          </div>
                        )}
                      </div>

                      <div className="mt-5 md:mt-0 md:col-start-3 flex flex-col gap-6 lg:gap-[30px] md:pt-1">
                        <div className="flex flex-col">
                          {(item.publishDate || item.series) && (
                            <p className="flex flex-wrap items-baseline gap-x-3 text-[15px] md:text-[18px] lg:text-[22px] tracking-[0.02em] text-[#1C1D20]">
                              {item.publishDate && <time>{formatDate(item.publishDate)}</time>}
                              {item.series && <span className="text-[#3847FF]">{item.series}</span>}
                            </p>
                          )}
                          <h3 className="mt-2 lg:mt-3 text-[22px] md:text-[26px] lg:text-[32px] leading-[1.2] tracking-[-0.01em] font-normal text-[#1C1D20] decoration-[1.5px] underline-offset-[4px] group-hover:underline">
                            {item.title}
                          </h3>
                          {byline && (
                            <p className="mt-3 lg:mt-[22px] flex items-center gap-3 lg:gap-4 text-[15px] md:text-[17px] lg:text-[20px] text-[#1C1D20]">
                              <span aria-hidden="true" className="inline-block h-[8px] w-[8px] lg:h-[10px] lg:w-[10px] shrink-0 rounded-full bg-[#1C1D20]" />
                              {byline}
                            </p>
                          )}
                        </div>
                        <span className="flex items-center text-[14px] md:text-[17px] lg:text-[20px] tracking-[0.02em] text-[#1C1D20]">
                          <Arrow />
                          Learn more
                        </span>
                      </div>
                    </article>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        {items.length > 0 && (
          <div className="mt-12 flex justify-center">
            <Link
              href="/insights"
              className="bg-[#1C1D20] px-12 py-3 text-[13px] text-white transition-colors hover:bg-[#3847FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3847FF]"
            >
              Read more
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

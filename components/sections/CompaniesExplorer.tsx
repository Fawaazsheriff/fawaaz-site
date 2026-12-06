"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { sentenceCase } from "@/lib/format";
import { CompanyProfile, type CompanyRow } from "./CompanyProfile";

/**
 * Companies page in the layout of Sequoia's "Our Companies":
 * a Spotlights grid of large image tiles, and an All Companies table with
 * category filters, sortable columns and rows that open into the full profile.
 * Colours and type are the site's own (ink #1C1D20, blue #3847FF, Inter Tight).
 */
type View = "spotlights" | "all";
type SortKey = "title" | "tag";

const pill =
  "inline-flex h-[40px] items-center rounded-full px-5 text-[12px] uppercase tracking-[0.08em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3847FF]";

function Chevron({ dir }: { dir: "up" | "down" | "both" }) {
  return (
    <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true" className="ml-2 inline-block">
      {dir !== "down" && <path d="M1.5 5 5 1.5 8.5 5" stroke="currentColor" strokeWidth="1.1" fill="none" />}
      {dir !== "up" && <path d="M1.5 7 5 10.5 8.5 7" stroke="currentColor" strokeWidth="1.1" fill="none" />}
    </svg>
  );
}

function Plus({ open }: { open: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" className="transition-transform duration-300" style={{ transform: open ? "rotate(45deg)" : "none" }}>
      <path d="M9 1v16M1 9h16" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

/** A spotlight tile: image with the company name and one line, framed by hairlines like Sequoia's grid. */
function Spotlight({ c }: { c: CompanyRow }) {
  return (
    <li className="relative p-2 md:p-4">
      {/* hairline frame, inset like the reference */}
      <span aria-hidden="true" className="absolute inset-x-2 top-0 h-px bg-[#dfe3e7] md:inset-x-4" />
      <span aria-hidden="true" className="absolute inset-x-2 bottom-0 h-px bg-[#dfe3e7] md:inset-x-4" />
      <span aria-hidden="true" className="absolute inset-y-2 left-0 w-px bg-[#dfe3e7] md:inset-y-4" />
      <span aria-hidden="true" className="absolute inset-y-2 right-0 w-px bg-[#dfe3e7] md:inset-y-4" />

      <Link href={`/company/${c.slug}`} className="group relative block aspect-square overflow-hidden bg-[#1C1D20] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3847FF]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={c.imageUrl}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
        />
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0d1220]/85 via-[#0d1220]/25 to-transparent" />
        <span className="absolute inset-x-5 bottom-6 text-white md:inset-x-6 md:bottom-10">
          <span className="block text-[44px] leading-[1.05] tracking-[-0.02em] sm:text-[60px] lg:text-[80px] lg:leading-[1.1]">{c.title}</span>
          <span className="mt-3 block max-w-[560px] text-[18px] leading-[1.25] text-white/95 md:text-[24px] lg:text-[28px] lg:leading-[1.2]">{c.excerpt}</span>
        </span>
      </Link>
    </li>
  );
}

export function CompaniesExplorer({ companies, initialView }: { companies: CompanyRow[]; initialView: View }) {
  const [view, setView] = useState<View>(initialView);
  const [showFilters, setShowFilters] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [sort, setSort] = useState<{ key: SortKey; asc: boolean }>({ key: "title", asc: true });
  const [open, setOpen] = useState<string | null>(null);

  const categories = useMemo(() => Array.from(new Set(companies.map((c) => sentenceCase(c.tag)))).sort(), [companies]);

  const rows = useMemo(() => {
    const list = picked.length ? companies.filter((c) => picked.includes(sentenceCase(c.tag))) : companies.slice();
    list.sort((a, b) => {
      const x = (sort.key === "title" ? a.title : a.tag).toLowerCase();
      const y = (sort.key === "title" ? b.title : b.tag).toLowerCase();
      return (x < y ? -1 : x > y ? 1 : 0) * (sort.asc ? 1 : -1);
    });
    return list;
  }, [companies, picked, sort]);

  const switchView = (v: View) => {
    setView(v);
    setOpen(null);
    try {
      const u = new URL(window.location.href);
      if (v === "all") u.searchParams.set("view", "all");
      else u.searchParams.delete("view");
      window.history.replaceState(null, "", u.toString());
    } catch {}
  };

  const toggleSort = (key: SortKey) => setSort((s) => (s.key === key ? { key, asc: !s.asc } : { key, asc: true }));
  const toggleCat = (cat: string) => setPicked((p) => (p.includes(cat) ? p.filter((x) => x !== cat) : [...p, cat]));

  const cols = "grid grid-cols-[1fr_44px] md:grid-cols-[29%_29%_17%_19%_1fr] items-center";

  return (
    <section className="w-full px-4 md:px-12">
      {/* Tabs: stick under the navigation bar while scrolling */}
      <div className="sticky top-[72px] z-30 -mx-4 bg-white/95 px-4 backdrop-blur md:-mx-12 md:px-12">
        <div className="flex items-center justify-between gap-3 py-4 md:px-4">
          <div role="tablist" aria-label="View" className="flex gap-1.5">
            {(["spotlights", "all"] as View[]).map((v) => (
              <button
                key={v}
                role="tab"
                aria-selected={view === v}
                onClick={() => switchView(v)}
                className={`${pill} ${view === v ? "bg-[#3847FF] text-white" : "border border-[#1C1D20]/25 text-[#1C1D20] hover:border-[#1C1D20]"}`}
              >
                {v === "spotlights" ? "Spotlights" : "All companies"}
              </button>
            ))}
          </div>
          {view === "all" && (
            <button
              onClick={() => setShowFilters((s) => !s)}
              aria-expanded={showFilters}
              className={`${pill} gap-2 ${showFilters ? "bg-[#3847FF] text-white" : "border border-[#1C1D20]/25 text-[#1C1D20] hover:border-[#1C1D20]"}`}
            >
              <svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true">
                <path d="M0 3h14M0 9h14" stroke="currentColor" strokeWidth="1.1" />
                <circle cx="4" cy="3" r="1.8" fill="currentColor" />
                <circle cx="10" cy="9" r="1.8" fill="currentColor" />
              </svg>
              Filters{picked.length ? ` (${picked.length})` : ""}
            </button>
          )}
        </div>
        <span aria-hidden="true" className="block h-px bg-[#c9ccd1] md:mx-4" />
      </div>

      {view === "spotlights" ? (
        <ul className="grid grid-cols-1 md:grid-cols-2">
          {companies.map((c) => (
            <Spotlight key={c._id} c={c} />
          ))}
        </ul>
      ) : (
        <div className="md:px-4">
          {/* Category filters */}
          <div className={`grid transition-[grid-template-rows] duration-300 ${showFilters ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
            <div className="overflow-hidden">
              <p className="pt-4 text-[12px] font-medium uppercase tracking-[0.08em] text-[#1C1D20]">Category</p>
              <div className="flex flex-wrap gap-2 pb-5 pt-3">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => toggleCat(cat)}
                    aria-pressed={picked.includes(cat)}
                    className={`inline-flex h-[34px] items-center rounded-full px-4 text-[12px] uppercase tracking-[0.08em] transition-colors ${
                      picked.includes(cat) ? "bg-[#1C1D20] text-white" : "border border-[#1C1D20]/25 text-[#1C1D20] hover:border-[#1C1D20]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
                {picked.length > 0 && (
                  <button onClick={() => setPicked([])} className="h-[34px] px-3 text-[12px] uppercase tracking-[0.08em] text-[#3847FF] underline underline-offset-4">
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Table header */}
          <div className={`${cols} h-[44px] border-y border-[#c9ccd1] bg-[#f4f5f7] px-3 text-[12px] font-medium uppercase tracking-[0.08em] text-[#1C1D20]`}>
            <button onClick={() => toggleSort("title")} className="flex items-center text-left uppercase">
              Company name <Chevron dir={sort.key === "title" ? (sort.asc ? "up" : "down") : "both"} />
            </button>
            <span className="hidden md:block">Short description</span>
            <button onClick={() => toggleSort("tag")} className="hidden items-center text-left uppercase md:flex">
              Sector <Chevron dir={sort.key === "tag" ? (sort.asc ? "up" : "down") : "both"} />
            </button>
            <span className="hidden md:block">Partnering since</span>
            <span />
          </div>

          {/* Rows */}
          <ul>
            {rows.map((c) => {
              const isOpen = open === c._id;
              return (
                <li key={c._id} className="border-b border-[#dfe3e7]">
                  <button
                    onClick={() => setOpen(isOpen ? null : c._id)}
                    aria-expanded={isOpen}
                    className={`${cols} group min-h-[90px] w-full px-3 py-5 text-left transition-colors duration-200 ${
                      isOpen ? "bg-white text-[#1C1D20]" : "text-[#1C1D20] hover:bg-[#1C1D20] hover:text-white"
                    }`}
                  >
                    <span className="pr-6 text-[22px] uppercase leading-[1.1] tracking-[0.06em] md:text-[30px]">{c.title}</span>
                    <span className={`hidden pr-8 text-[13px] leading-[1.45] md:block ${isOpen ? "invisible" : ""}`}>{c.excerpt}</span>
                    <span className={`hidden text-[13px] md:block ${isOpen ? "invisible" : ""}`}>{sentenceCase(c.tag)}</span>
                    <span className="hidden text-[13px] md:block">{c.partneringSince || "—"}</span>
                    <span className="flex justify-end">
                      <Plus open={isOpen} />
                    </span>
                  </button>

                  <div className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.2,.7,.2,1)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">{isOpen && <CompanyProfile c={c} inRow />}</div>
                  </div>
                </li>
              );
            })}
            {rows.length === 0 && <li className="py-16 text-center text-[15px] text-[#767676]">No companies in this category yet.</li>}
          </ul>
        </div>
      )}
    </section>
  );
}

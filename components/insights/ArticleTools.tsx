"use client";

import { useEffect, useState } from "react";

/** Thin reading-progress bar pinned to the top of the window. */
export function ReadingProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setP(max > 0 ? Math.min(1, h.scrollTop / max) : 0);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);
  return (
    <div aria-hidden="true" className="fixed left-0 right-0 top-0 z-[60] h-[3px] bg-transparent">
      <div className="h-full origin-left bg-[#3847FF]" style={{ transform: `scaleX(${p})` }} />
    </div>
  );
}

/** Share on X, share on LinkedIn, copy link. */
export function ShareRow({ url, text }: { url: string; text: string }) {
  const [copied, setCopied] = useState(false);
  const x = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}&via=fawaaz_sheriff`;
  const li = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
  const btn = "inline-flex items-center gap-2 border border-[#1C1D20] px-4 py-2 text-[13px] text-[#1C1D20] transition-colors hover:bg-[#1C1D20] hover:text-white";
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="mr-1 text-[12px] uppercase tracking-[0.12em] text-[#767676]">Share</span>
      <a className={btn} href={x} target="_blank" rel="noopener noreferrer">X</a>
      <a className={btn} href={li} target="_blank" rel="noopener noreferrer">LinkedIn</a>
      <button
        type="button"
        className={btn}
        onClick={() => {
          navigator.clipboard?.writeText(url).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          });
        }}
      >
        {copied ? "Link copied" : "Copy link"}
      </button>
    </div>
  );
}


/** Substack-style section navigator: a rail beside the text on wide screens, a floating button on smaller ones. */
export function ArticleToc({ items, articleId }: { items: { id: string; label: string; num?: string }[]; articleId: string }) {
  const [active, setActive] = useState(0);
  const [show, setShow] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => {
      const art = document.getElementById(articleId);
      if (art) {
        const r = art.getBoundingClientRect();
        setShow(r.top < window.innerHeight * 0.35 && r.bottom > window.innerHeight * 0.5);
      }
      let a = 0;
      items.forEach((it, i) => {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.32) a = i;
      });
      setActive(a);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [items, articleId]);
  const go = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 96, behavior: "smooth" });
    setOpen(false);
  };
  const list = (big: boolean) => (
    <ol className={big ? "space-y-1" : "space-y-[2px]"}>
      {items.map((it, i) => {
        const on = i === active;
        return (
          <li key={it.id}>
            <button
              type="button"
              onClick={() => go(it.id)}
              aria-current={on ? "true" : undefined}
              className={`group flex w-full items-center gap-3 py-[6px] text-left transition-colors ${big ? "text-[15px]" : "text-[13px]"} ${
                on ? "text-[#1C1D20]" : "text-[#9aa0a8] hover:text-[#1C1D20]"
              }`}
            >
              <span className={`h-[2px] shrink-0 transition-all ${on ? "w-6 bg-[#3847FF]" : "w-3 bg-[#cfd3da] group-hover:w-5 group-hover:bg-[#1C1D20]"}`} />
              <span className="leading-[1.3]">
                {it.num && <span className={`mr-2 tabular-nums ${on ? "text-[#3847FF]" : ""}`}>{it.num}</span>}
                {it.label}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
  return (
    <>
      {/* wide screens: rail to the left of the text */}
      <nav
        aria-label="Contents"
        className={`fixed top-1/2 z-40 hidden w-[200px] -translate-y-1/2 transition-opacity duration-300 min-[1440px]:block ${show ? "opacity-100" : "pointer-events-none opacity-0"}`}
        style={{ left: "max(24px, calc(50% - 472px - 224px))" }}
      >
        <p className="mb-3 text-[11px] uppercase tracking-[0.14em] text-[#767676]">Contents</p>
        {list(false)}
      </nav>

      {/* smaller screens: floating button + sheet */}
      <div className={`fixed bottom-5 left-1/2 z-40 -translate-x-1/2 transition-opacity duration-300 min-[1440px]:hidden ${show ? "opacity-100" : "pointer-events-none opacity-0"}`}>
        {open && (
          <div className="mb-3 w-[min(86vw,340px)] border border-[#1C1D20] bg-white px-5 py-4 shadow-[0_10px_30px_rgba(0,0,0,0.12)]">
            <p className="mb-2 text-[11px] uppercase tracking-[0.14em] text-[#767676]">Contents</p>
            {list(true)}
          </div>
        )}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="mx-auto flex items-center gap-3 rounded-full bg-[#1C1D20] px-5 py-3 text-[13px] text-white shadow-[0_6px_20px_rgba(0,0,0,0.18)]"
        >
          {items[active]?.num && <span className="tabular-nums text-[#9fa8ff]">{items[active].num}</span>}
          <span className="max-w-[52vw] truncate">{items[active]?.label}</span>
          <span aria-hidden="true">{open ? "×" : "≡"}</span>
        </button>
      </div>
    </>
  );
}

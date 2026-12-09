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

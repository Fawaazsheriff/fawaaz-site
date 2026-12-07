"use client";

// Shared kit for animated article figures, in the same visual language as the homepage story:
// light-grey isometric line drawings, one blue accent, and white annotation cards with a blue rule.
import { useEffect, useRef, useState, type ReactNode } from "react";

export const C = {
  bg: "#F5F6F7",
  ground: "#F3F4F5",
  top: "#FFFFFF", // lit top face
  left: "#ECEEF1", // left face
  right: "#D1D5DB", // right (shaded) face
  mid: "#E3E6EA",
  dark: "#B8BEC7",
  ink: "#3A3E46", // outlines (use at ~0.72 opacity)
  inkSoft: "rgba(58,62,70,0.3)",
  blue: "#3847FF",
  blueSoft: "#7D88FF",
  blueWash: "rgba(56,71,255,0.08)",
  text: "#1C1D20",
  muted: "#5a5d63",
  grey: "#9AA1AB",
};

/** Isometric projection: x to the right-down, y to the left-down, z up. Unit = 1 grid cell. */
export function iso(x: number, y: number, z = 0, s = 20): [number, number] {
  const c = Math.cos(Math.PI / 6);
  return [(x - y) * c * s, (x + y) * 0.5 * s - z * s];
}

/** SVG points string for a list of [x,y,z] in iso space. */
export function isoPts(pts: [number, number, number][], s = 20, ox = 0, oy = 0) {
  return pts.map(([x, y, z]) => iso(x, y, z, s)).map(([a, b]) => `${(a + ox).toFixed(1)},${(b + oy).toFixed(1)}`).join(" ");
}

/** An isometric box (three visible faces with ink outlines). */
export function IsoBox({
  x, y, z = 0, w, d, h, s = 20, ox = 0, oy = 0, top = C.top, left = C.left, right = C.right, stroke = C.ink, strokeOpacity = 0.72, className, style,
}: {
  x: number; y: number; z?: number; w: number; d: number; h: number; s?: number; ox?: number; oy?: number;
  top?: string; left?: string; right?: string; stroke?: string; strokeOpacity?: number; className?: string; style?: React.CSSProperties;
}) {
  const P = (a: number, b: number, c: number): [number, number, number] => [a, b, c];
  const topF = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
  const leftF = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)];
  const rightF = [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)];
  const sp = { stroke, strokeOpacity, strokeWidth: 1, strokeLinejoin: "round" as const };
  return (
    <g className={className} style={style}>
      <polygon points={isoPts(leftF, s, ox, oy)} fill={left} {...sp} />
      <polygon points={isoPts(rightF, s, ox, oy)} fill={right} {...sp} />
      <polygon points={isoPts(topF, s, ox, oy)} fill={top} {...sp} />
    </g>
  );
}

/** True once the element has been at least `threshold` visible. Stays true. Honours reduced motion. */
export function useInView<T extends Element>(threshold = 0.35) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(rm);
    if (rm || !ref.current || typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (setSeen(true), io.disconnect())),
      { threshold }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, seen, reduced };
}

/** Width of the element, for switching between desktop and phone layouts. */
export function useWidth<T extends Element>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return { ref, w };
}

/** The homepage annotation card: white, a blue rule, a blue kicker and a short line of copy. */
export function Label({
  kicker, children, side = "l", className = "", style,
}: { kicker: string; children?: ReactNode; side?: "l" | "r"; className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={`flex flex-col gap-[3px] bg-white/[0.94] px-3 pb-[9px] pt-2 shadow-[0_2px_10px_rgba(0,0,0,0.08)] ${
        side === "r" ? "border-r-2 text-right" : "border-l-2"
      } border-[#3847FF] ${className}`}
      style={style}
    >
      <span className="text-[11px] uppercase tracking-[0.1em] text-[#3847FF] md:text-[12px]">{kicker}</span>
      {children && <span className="text-[13px] leading-[1.3] text-[#1C1D20] md:text-[15px]">{children}</span>}
    </div>
  );
}

/** A small stat chip: a big blue figure and a short label. */
export function Chip({ figure, children, className = "", style }: { figure: string; children: ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`flex items-baseline gap-2 rounded-[2px] border border-[#3847FF]/25 bg-white px-3 py-2 ${className}`} style={style}>
      <span className="whitespace-nowrap text-[17px] font-medium leading-none tracking-[-0.01em] text-[#3847FF] md:text-[19px]">{figure}</span>
      <span className="text-[12px] leading-[1.3] text-[#1C1D20] md:text-[13px]">{children}</span>
    </div>
  );
}

/** Figure frame used by every visual: grey stage, title, and a sources line underneath. */
export function Figure({
  n, title, sub, children, source = "Sources: company releases, interviews, Tracxn",
}: { n: number; title: string; sub?: string; children: ReactNode; source?: string }) {
  return (
    <figure className="my-10 md:my-14 lg:-mx-28">
      <div className="mb-4 flex items-baseline gap-3 px-1">
        <span className="text-[12px] uppercase tracking-[0.14em] text-[#3847FF]">Figure {n}</span>
        <span className="h-px flex-1 bg-[#d7dadf]" aria-hidden="true" />
      </div>
      <h3 className="px-1 text-[21px] font-normal leading-[1.25] tracking-[-0.01em] text-[#1C1D20] md:text-[26px]">{title}</h3>
      {sub && <p className="mt-1 px-1 text-[14px] leading-[1.5] text-[#5a5d63] md:text-[15px]">{sub}</p>}
      <div className="relative mt-5 overflow-hidden rounded-[2px] bg-[#F5F6F7]">{children}</div>
      <figcaption className="mt-3 px-1 text-[11.5px] leading-[1.5] text-[#767676]">{source}</figcaption>
    </figure>
  );
}

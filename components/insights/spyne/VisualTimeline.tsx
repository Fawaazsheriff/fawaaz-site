"use client";

import type { CSSProperties, ReactNode } from "react";
import { C, IsoBox, Chip, Label, iso, isoPts, useInView, useWidth } from "../kit";

// Figure 2: Spyne's road from 2018 to 2026. An isometric road with five plinths that rise over
// time, a small line-drawn object on each, and two faint "how it sold" bands along the road.

type Milestone = { kicker: string; copy: string; fig: string; chip: string };
const M: Milestone[] = [
  { kicker: "2018 · Day 0", copy: "A product for photographers fails", fig: "$200K", chip: "18 months" },
  { kicker: "2020 · The pivot", copy: "3,000 photographers, then a DIY AI phone app", fig: "3,000", chip: "photographers (Amazon, OYO, Yatra)" },
  { kicker: "2021–23 · The bet", copy: "Cars, then auto-only and US‑first", fig: "70%+", chip: "of revenue given up" },
  { kicker: "2024–25 · The integration toll", copy: "0 → 1,200+ US rooftops in 15 months; $16M Series A", fig: "1,200+", chip: "US rooftops" },
  { kicker: "2026 · Toll #2: AI agents", copy: "Vini live at 115 US dealers; 3,000+ dealerships", fig: "115", chip: "dealers on Vini" },
];
const PLINTH_H = [0.22, 0.42, 0.66, 0.92, 1.22];
const COS = Math.cos(Math.PI / 6);
const INK = { stroke: C.ink, strokeOpacity: 0.72, strokeWidth: 1, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// Build-in timing (seconds)
const T_PLINTH = (i: number) => 0.55 + i * 0.5;
const T_BANDS = 3.0;
const T_INSET = 3.3;
const T_MARK = 3.9;
const GLIDE = 2.2;

/* ---------- small geometry helpers (local iso coordinates around a plinth centre) ---------- */

function pt(x: number, y: number, z: number, s: number, ox: number, oy: number) {
  const [a, b] = iso(x, y, z, s);
  return [a + ox, b + oy] as const;
}
/** A circle in the plane spanned by two iso axes, as a polygon point string. */
function circle(cx: number, cy: number, cz: number, r: number, plane: "xz" | "yz" | "xy", s: number, ox: number, oy: number) {
  const out: string[] = [];
  for (let i = 0; i < 28; i++) {
    const t = (i / 28) * Math.PI * 2;
    const a = Math.cos(t) * r, b = Math.sin(t) * r;
    const [x, y, z] = plane === "xz" ? [cx + a, cy, cz + b] : plane === "yz" ? [cx, cy + a, cz + b] : [cx + a, cy + b, cz];
    const [px, py] = pt(x, y, z, s, ox, oy);
    out.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }
  return out.join(" ");
}
const line = (a: readonly number[], b: readonly number[]) => `M${a[0].toFixed(1)},${a[1].toFixed(1)}L${b[0].toFixed(1)},${b[1].toFixed(1)}`;

/* ---------- the five objects ---------- */

function Tripod({ s, ox, oy, z }: { s: number; ox: number; oy: number; z: number }) {
  const P = (x: number, y: number, zz: number) => pt(x, y, z + zz, s, ox, oy);
  const apex = P(0, 0, 0.95);
  const feet = [P(0.42, 0.05, 0), P(-0.22, 0.38, 0), P(-0.2, -0.38, 0)];
  return (
    <g>
      {feet.map((f, i) => (
        <path key={i} d={line(apex, f)} fill="none" {...INK} />
      ))}
      <path d={line(apex, P(0, 0, 0.42))} fill="none" {...INK} />
      <IsoBox x={-0.14} y={-0.14} z={z + 0.95} w={0.28} d={0.28} h={0.05} s={s} ox={ox} oy={oy} />
      {/* empty spot where a camera would sit */}
      <polygon points={circle(0, 0, z + 1.0, 0.07, "xy", s, ox, oy)} fill="none" stroke={C.ink} strokeOpacity={0.4} strokeWidth={0.8} strokeDasharray="1.5 1.5" />
    </g>
  );
}

function Phone({ s, ox, oy, z, signal }: { s: number; ox: number; oy: number; z: number; signal?: boolean }) {
  // a phone standing on its short edge, screen facing the viewer's right
  const w = 0.1, d = 0.56, h = 0.98;
  const x0 = -0.05, y0 = -0.28;
  const face = (u0: number, u1: number, z0: number, z1: number) =>
    isoPts([[x0 + w, y0 + u0, z + z0], [x0 + w, y0 + u1, z + z0], [x0 + w, y0 + u1, z + z1], [x0 + w, y0 + u0, z + z1]], s, ox, oy);
  return (
    <g>
      <IsoBox x={x0} y={y0} z={z} w={w} d={d} h={h} s={s} ox={ox} oy={oy} right="#F7F8F9" />
      <polygon points={face(0.06, d - 0.06, 0.1, h - 0.1)} fill={signal ? C.blueWash : "#fff"} stroke={C.ink} strokeOpacity={0.45} strokeWidth={0.8} />
      {signal ? (
        // a small voice waveform on the screen
        [0.16, 0.22, 0.28, 0.34, 0.4].map((u, i) => {
          const amp = [0.08, 0.16, 0.24, 0.14, 0.07][i];
          return <path key={i} d={line(pt(x0 + w, y0 + u, z + 0.5 - amp, s, ox, oy), pt(x0 + w, y0 + u, z + 0.5 + amp, s, ox, oy))} stroke={C.blue} strokeWidth={1.6} strokeLinecap="round" />;
        })
      ) : (
        <>
          {/* camera viewfinder: a frame and a shutter */}
          <polygon points={face(0.14, d - 0.14, 0.42, 0.74)} fill="none" stroke={C.ink} strokeOpacity={0.4} strokeWidth={0.8} />
          <polygon points={circle(x0 + w, y0 + d / 2, z + 0.24, 0.06, "yz", s, ox, oy)} fill="#fff" stroke={C.ink} strokeOpacity={0.6} strokeWidth={0.9} />
        </>
      )}
    </g>
  );
}

function Car({ s, ox, oy, z }: { s: number; ox: number; oy: number; z: number }) {
  // car pointing along the road (iso -y), body then cabin, wheels on the visible side
  const L = 1.1, Wd = 0.56;
  const x0 = -Wd / 2, y0 = -L / 2;
  return (
    <g>
      <IsoBox x={x0} y={y0} z={z + 0.1} w={Wd} d={L} h={0.24} s={s} ox={ox} oy={oy} />
      <IsoBox x={x0 + 0.04} y={y0 + 0.3} z={z + 0.34} w={Wd - 0.08} d={0.56} h={0.2} s={s} ox={ox} oy={oy} />
      {/* windows on the cabin side */}
      <polygon
        points={isoPts([[x0 + Wd - 0.04, y0 + 0.36, z + 0.38], [x0 + Wd - 0.04, y0 + 0.8, z + 0.38], [x0 + Wd - 0.04, y0 + 0.8, z + 0.5], [x0 + Wd - 0.04, y0 + 0.36, z + 0.5]], s, ox, oy)}
        fill="#fff" stroke={C.ink} strokeOpacity={0.45} strokeWidth={0.8}
      />
      {[y0 + 0.24, y0 + L - 0.24].map((wy, i) => (
        <polygon key={i} points={circle(x0 + Wd + 0.005, wy, z + 0.12, 0.12, "yz", s, ox, oy)} fill={C.dark} stroke={C.ink} strokeOpacity={0.72} strokeWidth={1} />
      ))}
    </g>
  );
}

function Showroom({ s, ox, oy, z }: { s: number; ox: number; oy: number; z: number }) {
  const w = 0.9, d = 0.95, h = 0.62;
  const x0 = -0.5, y0 = -d / 2;
  const glass = (u0: number, u1: number, z0: number, z1: number) =>
    isoPts([[x0 + w, y0 + u0, z + z0], [x0 + w, y0 + u1, z + z0], [x0 + w, y0 + u1, z + z1], [x0 + w, y0 + u0, z + z1]], s, ox, oy);
  const plugA = pt(x0 + w, y0 + 0.82, z + 0.18, s, ox, oy);
  const plugB = pt(x0 + w + 0.34, y0 + 0.98, z, s, ox, oy);
  return (
    <g>
      <IsoBox x={x0} y={y0} z={z} w={w} d={d} h={h} s={s} ox={ox} oy={oy} />
      <IsoBox x={x0 - 0.04} y={y0 - 0.04} z={z + h} w={w + 0.08} d={d + 0.08} h={0.06} s={s} ox={ox} oy={oy} />
      <polygon points={glass(0.08, 0.66, 0.06, 0.44)} fill="#fff" stroke={C.ink} strokeOpacity={0.5} strokeWidth={0.8} />
      {[0.27, 0.47].map((u) => (
        <path key={u} d={line(pt(x0 + w, y0 + u, z + 0.06, s, ox, oy), pt(x0 + w, y0 + u, z + 0.44, s, ox, oy))} stroke={C.ink} strokeOpacity={0.4} strokeWidth={0.8} />
      ))}
      {/* the blue connector: a cable out of the building into a plug */}
      <path d={`M${plugA[0].toFixed(1)},${plugA[1].toFixed(1)} C${(plugA[0] + 8).toFixed(1)},${(plugA[1] + 2).toFixed(1)} ${(plugB[0] - 6).toFixed(1)},${(plugB[1] - 10).toFixed(1)} ${plugB[0].toFixed(1)},${(plugB[1] - 4).toFixed(1)}`} fill="none" stroke={C.blue} strokeWidth={1.4} strokeLinecap="round" />
      <IsoBox x={x0 + w + 0.26} y={y0 + 0.9} z={z} w={0.16} d={0.16} h={0.14} s={s} ox={ox} oy={oy} top={C.blueSoft} left={C.blue} right={C.blue} stroke={C.blue} strokeOpacity={1} />
      <polygon points={circle(x0 + w, y0 + 0.82, z + 0.18, 0.045, "yz", s, ox, oy)} fill={C.blue} />
    </g>
  );
}

function Agent({ s, ox, oy, z }: { s: number; ox: number; oy: number; z: number }) {
  const top = pt(0.05, 0, z + 1.12, s, ox, oy);
  return (
    <g>
      <Phone s={s} ox={ox} oy={oy} z={z} signal />
      <g className="vt-signal" style={{ transformOrigin: `${top[0]}px ${top[1]}px` }}>
        {[0.32, 0.56, 0.8].map((r, i) => {
          const R = r * s;
          return (
            <path
              key={i}
              className="vt-arc"
              style={{ animationDelay: `${i * 0.35}s` }}
              d={`M${(top[0] - R * 0.7).toFixed(1)},${(top[1] - R * 0.35).toFixed(1)} Q${top[0].toFixed(1)},${(top[1] - R * 1.05).toFixed(1)} ${(top[0] + R * 0.7).toFixed(1)},${(top[1] - R * 0.35).toFixed(1)}`}
              fill="none"
              stroke={C.blue}
              strokeWidth={1.4}
              strokeLinecap="round"
              strokeOpacity={1 - i * 0.25}
            />
          );
        })}
      </g>
    </g>
  );
}

function MilestoneObject({ i, s, ox, oy, z }: { i: number; s: number; ox: number; oy: number; z: number }) {
  if (i === 0) return <Tripod s={s} ox={ox} oy={oy} z={z} />;
  if (i === 1) return <Phone s={s} ox={ox} oy={oy} z={z} />;
  if (i === 2) return <Car s={s} ox={ox} oy={oy} z={z} />;
  if (i === 3) return <Showroom s={s} ox={ox} oy={oy} z={z} />;
  return <Agent s={s} ox={ox} oy={oy} z={z} />;
}

/** Plinth plus its object, centred at screen (ox, oy) on the ground. */
function Station({ i, s, ox, oy, size = 1.3 }: { i: number; s: number; ox: number; oy: number; size?: number }) {
  const h = PLINTH_H[i];
  return (
    <g>
      <IsoBox x={-size / 2} y={-size / 2} z={0} w={size} d={size} h={h} s={s} ox={ox} oy={oy} />
      <MilestoneObject i={i} s={s} ox={ox} oy={oy} z={h} />
    </g>
  );
}

/** A milestone card: label plus chip. */
function Card({ m, width, style, className, wrap }: { m: Milestone; width: number; style?: CSSProperties; className?: string; wrap?: boolean }) {
  return (
    <div className={`vt-card absolute flex flex-col gap-[6px] ${className ?? ""}`} style={{ width, ...style }}>
      <Label kicker={m.kicker}>{m.copy}</Label>
      <Chip figure={m.fig} className="max-w-full self-start">{m.chip.length < 22 && !wrap ? <span className="whitespace-nowrap">{m.chip}</span> : m.chip}</Chip>
    </div>
  );
}

/** Revenue inset: two iso bars, $25K and $250K. */
function RevenueBars({ s, ox, oy }: { s: number; ox: number; oy: number }) {
  return (
    <g>
      <IsoBox x={-0.9} y={-0.55} z={0} w={1.8} d={1.1} h={0.06} s={s} ox={ox} oy={oy} />
      <g className="vt-bar" style={{ transitionDelay: `${T_INSET}s`, transformOrigin: `${ox}px ${oy}px` }}>
        <IsoBox x={-0.62} y={-0.2} z={0.06} w={0.4} d={0.4} h={0.25} s={s} ox={ox} oy={oy} />
      </g>
      <g className="vt-bar" style={{ transitionDelay: `${T_INSET + 0.3}s`, transformOrigin: `${ox}px ${oy}px` }}>
        <IsoBox x={0.22} y={-0.2} z={0.06} w={0.4} d={0.4} h={2.5} s={s} ox={ox} oy={oy} top={C.blueWash} />
        <path d={line(pt(0.62, 0.2, 0.06, s, ox, oy), pt(0.62, 0.2, 2.56, s, ox, oy))} stroke={C.blue} strokeWidth={1.2} />
      </g>
    </g>
  );
}

const STYLE = `
.vt-root .vt-draw{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset 1.5s cubic-bezier(.4,0,.2,1)}
.vt-root.vt-on .vt-draw{stroke-dashoffset:0}
.vt-root .vt-fade{opacity:0;transition:opacity .7s ease}
.vt-root.vt-on .vt-fade{opacity:1}
.vt-root .vt-rise{opacity:0;transform:translateY(14px);transition:opacity .6s ease,transform .8s cubic-bezier(.2,.7,.2,1)}
.vt-root.vt-on .vt-rise{opacity:1;transform:none}
.vt-root .vt-card{opacity:0;transform:translateY(8px);transition:opacity .6s ease,transform .6s ease}
.vt-root.vt-on .vt-card{opacity:1;transform:none}
.vt-root .vt-bar{transform:scaleY(0);transition:transform .9s cubic-bezier(.2,.7,.2,1)}
.vt-root.vt-on .vt-bar{transform:none}
.vt-root .vt-marker{opacity:0;transition:opacity .4s ease ${T_MARK}s,transform ${GLIDE}s cubic-bezier(.45,0,.2,1) ${T_MARK}s}
.vt-root.vt-on .vt-marker{opacity:1}
.vt-root.vt-on .vt-pulse{animation:vt-pulse 2.4s ease-out ${T_MARK + GLIDE}s infinite;transform-box:fill-box;transform-origin:center}
.vt-root.vt-on .vt-arc{animation:vt-arc 2.4s ease-in-out ${T_PLINTH(4) + 0.6}s infinite}
@keyframes vt-pulse{0%{transform:scale(.6);opacity:.55}80%,100%{transform:scale(2.4);opacity:0}}
@keyframes vt-arc{0%,100%{opacity:1}50%{opacity:.25}}
.vt-root.vt-still *{transition:none!important;animation:none!important}
`;

/* ---------- desktop layout ---------- */

// The road runs diagonally across the iso grid (direction (1,-3)), so it climbs gently left to right.
const RD = [1 / Math.sqrt(10), -3 / Math.sqrt(10)];
const RN = [3 / Math.sqrt(10), 1 / Math.sqrt(10)]; // across the road, towards the viewer

function Desktop({ w }: { w: number }) {
  const k = Math.min(1.1, w / 864);
  const s = 37 * k;
  const cardW = Math.round(Math.max(188, 200 * k));
  const U = [1.3, 4.5, 7.7, 10.9, 14.1];
  const T0 = -0.6, T1 = 15.0;
  const U2025 = U[3] + (0.5 / 1.5) * (U[4] - U[3]);
  const PX = -1.55; // plinth line, far side of the road
  const ox = 62 * k;
  const oy = Math.round(360 * k + 10);
  const H = Math.round(oy + 195 * k + 10);
  const P = (t: number, n: number, z = 0) => {
    const x = t * RD[0] + n * RN[0], y = t * RD[1] + n * RN[1];
    const [a, b] = iso(x, y, z, s);
    return [a + ox, b + oy] as const;
  };
  const poly = (pts: [number, number][]) => pts.map(([tt, n]) => P(tt, n).map((v) => v.toFixed(1)).join(",")).join(" ");
  const hw = 0.55;
  const lane = [0.8, 1.0];
  const ss = s * 0.9; // station scale

  const dashes: number[] = [];
  for (let u = T0 + 0.5; u < T1 - 0.5; u += 0.9) dashes.push(u);

  const markStart = P(T0 + 0.3, 0);
  const markEnd = P(U[4], 0);
  const objTop = [1.0, 0.98, 0.56, 0.7, 1.2].map((o, i) => P(U[i], PX, (PLINTH_H[i] + o) * 0.9)[1]);

  const cards = M.map((_, i) => {
    const [px] = P(U[i], PX);
    if (i === 4) return { left: Math.min(w - cardW - 12, px + 46 * k), top: Math.max(14, objTop[4] - 62 * k) };
    if (i % 2 === 0) return { left: Math.max(14, px - cardW / 2 - (i === 2 ? 8 * k : 0)), bottom: H - objTop[i] + (i === 0 ? 34 : 10) * k };
    const a = P(U[i], 2.0);
    return { left: a[0] - 34 * k, top: a[1] + 6 };
  });

  // revenue inset sits in the quiet corner below the start of the road: bar pair, then its label
  const insetW = Math.round(Math.min(224, (cards[1].left as number) - 30));
  const insetBars = [16 + 56 * k, H - 16 - 98] as const;

  // ground text: runs along the road and lies flat on the ground
  const ground = (tt: number, n: number) => {
    const [a, b] = P(tt, n);
    const ex = iso(RD[0], RD[1], 0, 1), ey = iso(RN[0], RN[1], 0, 1);
    return `matrix(${ex[0].toFixed(4)},${ex[1].toFixed(4)},${ey[0].toFixed(4)},${ey[1].toFixed(4)},${a.toFixed(1)},${b.toFixed(1)})`;
  };
  const fs = 11.5 * Math.max(0.92, k);

  return (
    <div className="relative" style={{ height: H }}>
      <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} className="absolute inset-0" aria-hidden="true">
        {/* ground slab under the road */}
        <polygon points={poly([[T0 - 0.3, -2.6], [T1 + 0.3, -2.6], [T1 + 0.3, 1.9], [T0 - 0.3, 1.9]])} fill="#fff" fillOpacity={0.7} stroke={C.ink} strokeOpacity={0.18} />
        {/* road surface + edges */}
        <polygon points={poly([[T0, -hw], [T1, -hw], [T1, hw], [T0, hw]])} fill={C.left} />
        {[-hw, hw].map((n) => (
          <path key={n} d={line(P(T0, n), P(T1, n))} pathLength={1} className="vt-draw" fill="none" {...INK} strokeOpacity={0.55} />
        ))}
        {dashes.map((u, i) => (
          <path key={u} d={line(P(u, 0), P(u + 0.42, 0))} stroke={C.ink} strokeOpacity={0.3} strokeWidth={1.2} className="vt-fade" style={{ transitionDelay: `${0.1 + (i / dashes.length) * 1.3}s` }} />
        ))}
        {/* milestone ticks: from the plinth across the road */}
        {U.map((u, i) => (
          <path key={u} d={line(P(u, PX + 0.6), P(u, hw))} stroke={i === 4 ? C.blue : C.ink} strokeOpacity={i === 4 ? 0.8 : 0.35} strokeWidth={1} className="vt-fade" style={{ transitionDelay: `${T_PLINTH(i)}s` }} />
        ))}

        {/* bands */}
        <g className="vt-fade" style={{ transitionDelay: `${T_BANDS}s` }}>
          <polygon points={poly([[U[1], lane[0]], [U2025 - 0.06, lane[0]], [U2025 - 0.06, lane[1]], [U[1], lane[1]]])} fill="rgba(58,62,70,0.14)" />
          <text transform={ground(U[1] + 0.1, lane[1] + 0.36 / k)} fontSize={fs} fill={C.muted}>
            Sold from India: free tools, outbound, video demos
          </text>
        </g>
        <g className="vt-fade" style={{ transitionDelay: `${T_BANDS + 0.35}s` }}>
          <polygon points={poly([[U2025 + 0.06, lane[0]], [T1, lane[0]], [T1, lane[1]], [U2025 + 0.06, lane[1]]])} fill={C.blueSoft} fillOpacity={0.55} />
          <text transform={ground(U2025 + 0.16, lane[1] + 0.36 / k)} fontSize={fs} fill={C.blue}>
            Dallas field team
          </text>
        </g>

        {/* stations */}
        {U.map((u, i) => {
          const [cx, cy] = P(u, PX);
          return (
            <g key={i} className="vt-rise" style={{ transitionDelay: `${T_PLINTH(i)}s` }}>
              <Station i={i} s={ss} ox={cx} oy={cy} />
            </g>
          );
        })}

        {/* revenue inset */}
        <g className="vt-fade" style={{ transitionDelay: `${T_INSET - 0.2}s` }}>
          <RevenueBars s={s * 0.5} ox={insetBars[0]} oy={insetBars[1]} />
        </g>

        {/* marker */}
        <g className="vt-marker" style={{ transform: `translate(${markStart[0]}px, ${markStart[1]}px)` }}>
          <ellipse className="vt-pulse" cx={0} cy={0} rx={9 * k} ry={5.2 * k} fill="none" stroke={C.blue} strokeWidth={1.2} />
          <ellipse cx={0} cy={0} rx={6 * k} ry={3.5 * k} fill={C.blue} />
          <ellipse cx={0} cy={-1} rx={2.2 * k} ry={1.3 * k} fill="#fff" fillOpacity={0.9} />
        </g>
      </svg>

      {cards.map((pos, i) => (
        <Card key={i} m={M[i]} width={i === 1 ? Math.round(cardW * 1.18) : i === 4 ? Math.round(cardW * 1.15) : cardW} style={{ ...pos, transitionDelay: `${T_PLINTH(i) + 0.25}s` }} />
      ))}
      <div className="vt-card absolute" style={{ left: 16, bottom: 16, width: insetW, transitionDelay: `${T_INSET}s` }}>
        <Label kicker="Monthly revenue">$25K → $250K in 12 months (2022–23)</Label>
      </div>
      <MarkerEnd x={markEnd[0]} y={markEnd[1]} />
    </div>
  );
}

/** Pushes the marker's resting position via a CSS variable-free style rule (keeps the SVG static). */
function MarkerEnd({ x, y }: { x: number; y: number }) {
  return <style>{`.vt-root.vt-on .vt-marker{transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px)!important}`}</style>;
}

/* ---------- phone layout ---------- */

function PhoneLayout({ w }: { w: number }) {
  const s = 23;
  const small = w < 360;
  const roadX = small ? 30 : 40;
  const stX = small ? 74 : 86; // plinth centre x
  const cardL = small ? 112 : 132;
  const cardW = w - cardL - 8;
  const pitch = small ? 206 : 158;
  const top0 = 22;
  const rows = M.map((_, i) => top0 + i * pitch);
  const groundY = (i: number) => rows[i] + 92;
  const insetTop = rows[4] + pitch + 6;
  const H = insetTop + 120;
  const roadTop = 8, roadBot = insetTop - 14;
  const yOfYear = (yr: number) => {
    const yrs = [2018, 2020, 2022, 2024.5, 2026];
    for (let i = 0; i < 4; i++) if (yr <= yrs[i + 1]) return groundY(i) + ((yr - yrs[i]) / (yrs[i + 1] - yrs[i])) * (groundY(i + 1) - groundY(i));
    return groundY(4);
  };
  const y2025 = yOfYear(2025);
  const hw = 9;
  const dashes: number[] = [];
  for (let y = roadTop + 10; y < roadBot - 10; y += 22) dashes.push(y);
  const markStart = [roadX, roadTop + 6];
  const markEnd = [roadX, groundY(4)];

  return (
    <div className="relative" style={{ height: H }}>
      <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} className="absolute inset-0" aria-hidden="true">
        {/* road */}
        <rect x={roadX - hw} y={roadTop} width={hw * 2} height={roadBot - roadTop} fill={C.left} />
        {[-hw, hw].map((dx) => (
          <path key={dx} d={`M${roadX + dx},${roadTop}V${roadBot}`} pathLength={1} className="vt-draw" fill="none" {...INK} strokeOpacity={0.55} />
        ))}
        {dashes.map((y, i) => (
          <path key={y} d={`M${roadX},${y}v10`} stroke={C.ink} strokeOpacity={0.35} strokeWidth={1.2} className="vt-fade" style={{ transitionDelay: `${0.1 + (i / dashes.length) * 1.3}s` }} />
        ))}
        {M.map((_, i) => (
          <g key={i} className="vt-fade" style={{ transitionDelay: `${T_PLINTH(i)}s` }}>
            <path d={`M${roadX - hw},${groundY(i)}H${stX - 10}`} stroke={i === 4 ? C.blue : C.ink} strokeOpacity={i === 4 ? 0.8 : 0.35} strokeWidth={1} />
          </g>
        ))}
        {/* bands, to the left of the road */}
        <g className="vt-fade" style={{ transitionDelay: `${T_BANDS}s` }}>
          <rect x={4} y={groundY(1)} width={3} height={y2025 - 3 - groundY(1)} fill="rgba(58,62,70,0.22)" />
        </g>
        <g className="vt-fade" style={{ transitionDelay: `${T_BANDS + 0.35}s` }}>
          <rect x={4} y={y2025 + 3} width={3} height={roadBot - y2025 - 3} fill={C.blueSoft} />
        </g>
        {M.map((_, i) => (
          <g key={i} className="vt-rise" style={{ transitionDelay: `${T_PLINTH(i)}s` }}>
            <Station i={i} s={s} ox={stX} oy={groundY(i)} size={1.25} />
          </g>
        ))}
        <g className="vt-fade" style={{ transitionDelay: `${T_INSET - 0.2}s` }}>
          <RevenueBars s={17} ox={stX} oy={insetTop + 96} />
        </g>
        <g className="vt-marker" style={{ transform: `translate(${markStart[0]}px, ${markStart[1]}px)` }}>
          <circle className="vt-pulse" cx={0} cy={0} r={8} fill="none" stroke={C.blue} strokeWidth={1.2} />
          <circle cx={0} cy={0} r={5} fill={C.blue} />
          <circle cx={0} cy={0} r={1.8} fill="#fff" />
        </g>
      </svg>
      {/* band captions: vertical, reading bottom to top */}
      <BandText top={groundY(1)} height={y2025 - groundY(1)} color={C.muted} delay={T_BANDS}>
        Sold from India: free tools, outbound, video demos
      </BandText>
      <BandText top={y2025} height={roadBot - y2025} color={C.blue} delay={T_BANDS + 0.35}>
        Dallas field team
      </BandText>
      {M.map((m, i) => (
        <Card key={i} m={m} wrap={small} width={cardW} style={{ left: cardL, top: rows[i] + 8, transitionDelay: `${T_PLINTH(i) + 0.25}s` }} />
      ))}
      <div className="vt-card absolute" style={{ left: cardL, top: insetTop + 24, width: cardW, transitionDelay: `${T_INSET}s` }}>
        <Label kicker="Monthly revenue, 2022–23">$25K → $250K in 12 months</Label>
      </div>
      <style>{`.vt-root.vt-on .vt-marker{transform:translate(${markEnd[0]}px,${markEnd[1]}px)!important}`}</style>
    </div>
  );
}

function BandText({ top, height, color, delay, children }: { top: number; height: number; color: string; delay: number; children: ReactNode }) {
  return (
    <div
      className="vt-card absolute flex items-center justify-center"
      style={{ left: 10, top, height, width: 16, transitionDelay: `${delay}s` }}
    >
      <span className="whitespace-nowrap text-[12px] leading-none" style={{ color, writingMode: "vertical-rl", transform: "rotate(180deg)" }}>
        {children}
      </span>
    </div>
  );
}

/* ---------- root ---------- */

export function VisualTimeline() {
  const { ref: wref, w } = useWidth<HTMLDivElement>();
  const { ref: vref, seen, reduced } = useInView<HTMLDivElement>();
  // Stacked layout below 760px: the diagonal road needs ~760px to keep every card clear.
  const phone = w > 0 && w < 760;
  return (
    <div ref={wref} className="w-full" role="img" aria-label="Spyne, 2018 to 2026. 2018: a product for photographers fails after 18 months and $200K. 2020: 3,000 photographers shooting for Amazon, OYO and Yatra, then a DIY AI phone app. 2021–23: cars, then auto-only and US-first, giving up 70%+ of revenue. 2024–25: the integration toll, 0 to 1,200+ US rooftops in 15 months and a $16M Series A. 2026: toll #2, Vini live at 115 US dealers, 3,000+ dealerships. Monthly revenue went from $25K to $250K in 12 months in 2022–23.">
      <div ref={vref} className={`vt-root relative w-full ${seen ? "vt-on" : ""} ${reduced ? "vt-still" : ""}`}>
        <style>{STYLE}</style>
        {w === 0 ? <div style={{ height: 520 }} /> : phone ? <div className="mx-auto" style={{ maxWidth: 560 }}><PhoneLayout w={Math.min(w, 560)} /></div> : <Desktop w={w} />}
      </div>
    </div>
  );
}

"use client";

import type { CSSProperties, ReactNode } from "react";
import { C, IsoBox, Label, Chip, iso, useInView, useWidth } from "../kit";

// Figure 1: one used car travels through six isometric stations. Stations 1–4 are Studio AI
// (the shop window), 5–6 are Vini AI (the salesperson who never goes home).

const CAPTIONS = [
  "Car lands on the lot",
  "Staff shoot it on a phone",
  "Studio photos, 360° spin, video, same day",
  "Listed on website and marketplaces",
  "Buyer calls at 9 pm",
  "Vini AI books the test drive",
];

const CHIPS: [string, string][] = [
  ["1–2 weeks → under 12 hours", "time to list"],
  ["~$80 → $3–8", "cost per car"],
  ["56%", "of dealer sales calls answered (industry, H1 2026)"],
];

// Build-in timeline (seconds)
const T_ST = [0.2, 0.75, 1.3, 1.85, 2.45, 3.0];
const T_BR = [3.55, 3.75];
const T_CHIP = [3.95, 4.1, 4.25];
const T_LOOP = 4.4;
const PULSE_P = 7; // seconds per pulse cycle
const PULSE_TRAVEL = 0.8; // fraction of the cycle the pulse is moving
const PULSE_L = 64; // pulse length in user units

const INK = 0.72;
const PL = 1.9; // plinth half-size in grid units
const SQ = Math.cos(Math.PI / 6);
const NS = { vectorEffect: "non-scaling-stroke" as const };

type Ctx = { cx: number; cy: number; s: number; on: boolean; reduced: boolean };

function makeP(cx: number, cy: number, s: number) {
  return (x: number, y: number, z = 0): [number, number] => {
    const [a, b] = iso(x, y, z, s);
    return [cx + a, cy + b];
  };
}
const pts = (l: [number, number][]) => l.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(" ");

/** Build-in style: fade + rise. */
function rise(on: boolean, reduced: boolean, d: number, dy = 8): CSSProperties {
  if (reduced) return {};
  return {
    opacity: on ? 1 : 0,
    transform: on ? "translateY(0px)" : `translateY(${dy}px)`,
    transition: `opacity .7s ease ${d}s, transform .9s cubic-bezier(.2,.7,.2,1) ${d}s`,
  };
}

/** A group in plan coordinates (iso ground plane), lifted to height z. */
function Plan({ tx, ty, s, z = 0, children }: { tx: number; ty: number; s: number; z?: number; children: ReactNode }) {
  return (
    <g transform={`translate(${tx.toFixed(2)},${(ty - z * s).toFixed(2)})`}>
      <g transform={`matrix(${SQ * s},${0.5 * s},${-SQ * s},${0.5 * s},0,0)`}>{children}</g>
    </g>
  );
}

/** A car built from stacked plan-view layers, so it can turn on a turntable. */
function Car({ tx, ty, s, z0 = 0, angle = 0, spin = false }: { tx: number; ty: number; s: number; z0?: number; angle?: number; spin?: boolean }) {
  const layers: ReactNode[] = [];
  const step = 1 / s;
  const wrap = (key: string, z: number, node: ReactNode) => (
    <Plan key={key} tx={tx} ty={ty} s={s} z={z0 + z}>
      <g transform={`rotate(${angle})`}>
        <g className={spin ? "vp-spin" : undefined}>{node}</g>
      </g>
    </Plan>
  );
  // wheels
  const wheels = (
    <g fill={C.ink} fillOpacity={0.78}>
      {[-0.78, 0.78].map((x) =>
        [-0.76, 0.52].map((y) => <rect key={`${x}${y}`} x={x - 0.28} y={y} width={0.56} height={0.24} rx={0.07} />)
      )}
    </g>
  );
  for (let z = 0; z <= 0.2; z += step) layers.push(wrap(`w${z}`, z, wheels));
  // body
  const body = (fill: string, stroke: boolean) => (
    <rect x={-1.3} y={-0.6} width={2.6} height={1.2} rx={0.24} fill={fill} stroke={stroke ? C.ink : "none"} strokeOpacity={INK} strokeWidth={1} {...NS} />
  );
  const bz0 = 0.17, bz1 = 0.5;
  layers.push(wrap("b0", bz0, body(C.right, true)));
  for (let z = bz0 + step; z < bz1; z += step) layers.push(wrap(`b${z}`, z, body(C.right, false)));
  layers.push(
    wrap(
      "btop",
      bz1,
      <g>
        {body(C.top, true)}
        <line x1={1.06} y1={-0.4} x2={1.06} y2={0.4} stroke={C.ink} strokeOpacity={0.3} strokeWidth={1} {...NS} />
        <line x1={-1.08} y1={-0.36} x2={-1.08} y2={0.36} stroke={C.ink} strokeOpacity={0.3} strokeWidth={1} {...NS} />
      </g>
    )
  );
  // cabin (glass band + roof)
  const cabin = (fill: string, stroke: boolean) => (
    <rect x={-0.88} y={-0.49} width={1.3} height={0.98} rx={0.16} fill={fill} stroke={stroke ? C.ink : "none"} strokeOpacity={INK} strokeWidth={1} {...NS} />
  );
  const cz1 = 0.86;
  layers.push(wrap("c0", bz1 + step, cabin(C.dark, true)));
  for (let z = bz1 + 2 * step; z < cz1; z += step) layers.push(wrap(`c${z}`, z, cabin(C.dark, false)));
  layers.push(wrap("ctop", cz1, cabin(C.top, true)));
  return <g>{layers}</g>;
}

function Plinth({ cx, cy, s }: { cx: number; cy: number; s: number }) {
  return <IsoBox x={-PL} y={-PL} z={-0.3} w={2 * PL} d={2 * PL} h={0.3} s={s} ox={cx} oy={cy} />;
}

/** Iso-circle ellipse radii for a plan circle of radius r. */
const ell = (r: number, s: number) => ({ rx: Math.SQRT2 * SQ * r * s, ry: Math.SQRT1_2 * r * s });

function StationDrawing({ i, ctx }: { i: number; ctx: Ctx }) {
  const { cx, cy, s, on, reduced } = ctx;
  const P = makeP(cx, cy, s);
  const d = T_ST[i];
  const sw = { stroke: C.ink, strokeOpacity: INK, strokeWidth: 1, strokeLinejoin: "round" as const };

  if (i === 0) {
    // Lot: painted bay lines, the car drops in.
    const line = (a: [number, number, number], b: [number, number, number], k: string) => {
      const [x1, y1] = P(...a);
      const [x2, y2] = P(...b);
      return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.ink} strokeOpacity={0.32} strokeWidth={1.2} />;
    };
    return (
      <g>
        <g style={rise(on, reduced, d - 0.1, 0)}>
          {line([-1.75, -0.95, 0], [1.55, -0.95, 0], "a")}
          {line([-1.75, 0.95, 0], [1.55, 0.95, 0], "b")}
          {line([-1.75, -0.95, 0], [-1.75, 0.95, 0], "c")}
          {line([-1.75, -1.75, 0], [1.55, -1.75, 0], "d")}
        </g>
        <g style={rise(on, reduced, d, -18)}>
          <Car tx={P(0, 0)[0]} ty={P(0, 0)[1]} s={s} />
        </g>
      </g>
    );
  }

  if (i === 1) {
    // A phone in front of the car frames it: viewfinder corners and a soft flash.
    const carC: [number, number] = [0.45, -0.62];
    const [ccx, ccy] = P(carC[0], carC[1]);
    const fr = { x0: -1.05, x1: 1.82, y0: -1.55, y1: 0.3 };
    const corner = (x: number, y: number, dx: number, dy: number, k: string) => (
      <polyline key={k} points={pts([P(x + dx, y), P(x, y), P(x, y + dy)])} fill="none" stroke={C.blue} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
    );
    const ph = { x: -1.5, y: 1.3, w: 1.3, d: 0.12, h: 2.3 };
    const F = (u: number, v: number) => P(ph.x + u, ph.y + ph.d, v);
    const flashE = ell(1.5, s);
    return (
      <g>
        <g style={rise(on, reduced, d)}>
          <Car tx={ccx} ty={ccy} s={s} angle={0} />
        </g>
        <g style={rise(on, reduced, d + 0.35, 0)}>
          {corner(fr.x0, fr.y0, 0.45, 0.45, "1")}
          {corner(fr.x1, fr.y0, -0.45, 0.45, "2")}
          {corner(fr.x1, fr.y1, -0.45, -0.45, "3")}
          {corner(fr.x0, fr.y1, 0.45, -0.45, "4")}
        </g>
        {!reduced && (
          <ellipse
            cx={ccx}
            cy={ccy - 0.5 * s}
            {...flashE}
            fill={C.blue}
            className={on ? "vp-flash" : undefined}
            style={{ opacity: 0, animationDelay: `${d + 0.5}s` }}
          />
        )}
        <g style={rise(on, reduced, d + 0.12)}>
          <IsoBox x={ph.x} y={ph.y} w={ph.w} d={ph.d} h={ph.h} s={s} ox={cx} oy={cy} left={C.top} />
          <polygon points={pts([F(0.12, 0.32), F(1.18, 0.32), F(1.18, 2.12), F(0.12, 2.12)])} fill={C.bg} {...sw} strokeOpacity={0.35} />
          {/* car in the viewfinder */}
          <polyline
            points={pts([F(0.28, 1.08), F(0.28, 1.22), F(0.45, 1.26), F(0.56, 1.44), F(0.86, 1.44), F(0.97, 1.26), F(1.04, 1.22), F(1.04, 1.08)])}
            fill={C.blueWash}
            stroke={C.blue}
            strokeWidth={1}
            strokeLinejoin="round"
          />
          <polyline points={pts([F(0.22, 1.62), F(0.22, 1.78), F(0.38, 1.78)])} fill="none" stroke={C.blue} strokeWidth={1} />
          <polyline points={pts([F(1.08, 0.82), F(1.08, 0.66), F(0.92, 0.66)])} fill="none" stroke={C.blue} strokeWidth={1} />
          <circle cx={F(0.65, 0.48)[0]} cy={F(0.65, 0.48)[1]} r={2.2} fill={C.blue} />
        </g>
      </g>
    );
  }

  if (i === 2) {
    // White turntable, a slowly turning car, a faint blue scan ring.
    const r = 1.5, h = 0.22;
    const [bx, by] = P(0, 0, 0);
    const [, ty] = P(0, 0, h);
    const e = ell(r, s);
    const side = `M${bx - e.rx},${ty} L${bx - e.rx},${by} A${e.rx},${e.ry} 0 0 0 ${bx + e.rx},${by} L${bx + e.rx},${ty} Z`;
    return (
      <g>
        <g style={rise(on, reduced, d)}>
          <Plan tx={bx} ty={by} s={s} z={0.01}>
            <circle r={1.8} fill="none" stroke={C.blueSoft} strokeOpacity={0.55} strokeWidth={1} {...NS} />
            <g className={reduced ? undefined : "vp-scan"}>
              <circle r={1.8} fill="none" stroke={C.blue} strokeWidth={0.06} pathLength={100} strokeDasharray="14 86" strokeLinecap="round" />
            </g>
          </Plan>
          <path d={side} fill={C.right} {...sw} />
          <ellipse cx={bx} cy={ty} {...e} fill={C.top} {...sw} />
          <Plan tx={bx} ty={by} s={s} z={h}>
            <circle r={r * 0.82} fill="none" stroke={C.ink} strokeOpacity={0.22} strokeWidth={1} {...NS} />
            <g className={reduced ? undefined : "vp-spin"}>
              {Array.from({ length: 12 }, (_, k) => {
                const a = (k / 12) * Math.PI * 2;
                return (
                  <line key={k} x1={Math.cos(a) * r * 0.86} y1={Math.sin(a) * r * 0.86} x2={Math.cos(a) * r * 0.95} y2={Math.sin(a) * r * 0.95} stroke={C.ink} strokeOpacity={0.35} strokeWidth={1} {...NS} />
                );
              })}
            </g>
          </Plan>
        </g>
        <g style={rise(on, reduced, d + 0.2)}>
          <Car tx={bx} ty={by} s={s} z0={h} angle={-30} spin={!reduced} />
        </g>
      </g>
    );
  }

  if (i === 3) {
    // Laptop with the listing card on screen.
    const sx = -1.6, sy = -0.55, sd = 0.12, sz = 0.12;
    const S = (u: number, v: number) => P(sx + u, sy + sd, sz + v);
    const rect = (u0: number, v0: number, u1: number, v1: number) => pts([S(u0, v0), S(u1, v0), S(u1, v1), S(u0, v1)]);
    const bar = (u0: number, u1: number, v: number, col: string, op: number, w = 2.4, k = "") => {
      const [x1, y1] = S(u0, v);
      const [x2, y2] = S(u1, v);
      return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={col} strokeOpacity={op} strokeWidth={w} strokeLinecap="round" />;
    };
    return (
      <g style={rise(on, reduced, d)}>
        <IsoBox x={-1.6} y={-0.43} w={3.2} d={2.05} h={0.12} s={s} ox={cx} oy={cy} />
        <polygon points={pts([P(-1.25, -0.2, 0.12), P(1.25, -0.2, 0.12), P(1.25, 0.95, 0.12), P(-1.25, 0.95, 0.12)])} fill={C.ground} stroke={C.ink} strokeOpacity={0.22} strokeWidth={1} />
        <polygon points={pts([P(-0.45, 1.12, 0.12), P(0.45, 1.12, 0.12), P(0.45, 1.48, 0.12), P(-0.45, 1.48, 0.12)])} fill="none" stroke={C.ink} strokeOpacity={0.22} strokeWidth={1} />
        <IsoBox x={sx} y={sy} z={sz} w={3.2} d={sd} h={2.2} s={s} ox={cx} oy={cy} left={C.top} />
        <polygon points={rect(0.14, 0.14, 3.06, 2.06)} fill={C.bg} stroke={C.ink} strokeOpacity={0.3} strokeWidth={1} />
        {/* photo with the car */}
        <polygon points={rect(0.32, 0.72, 1.72, 1.86)} fill={C.top} stroke={C.ink} strokeOpacity={0.35} strokeWidth={1} />
        <polyline
          points={pts([S(0.5, 0.92), S(0.5, 1.1), S(0.75, 1.16), S(0.92, 1.44), S(1.3, 1.44), S(1.46, 1.16), S(1.56, 1.1), S(1.56, 0.92)])}
          fill={C.left}
          stroke={C.ink}
          strokeOpacity={INK}
          strokeWidth={1}
          strokeLinejoin="round"
        />
        {/* thumbnails: photos, 360, video */}
        <polygon points={rect(0.32, 0.3, 0.74, 0.58)} fill={C.top} stroke={C.ink} strokeOpacity={0.3} strokeWidth={1} />
        <polygon points={rect(0.82, 0.3, 1.24, 0.58)} fill={C.top} stroke={C.blue} strokeOpacity={0.7} strokeWidth={1} />
        <polygon points={rect(1.32, 0.3, 1.72, 0.58)} fill={C.top} stroke={C.ink} strokeOpacity={0.3} strokeWidth={1} />
        <polygon points={pts([S(1.46, 0.36), S(1.46, 0.52), S(1.6, 0.44)])} fill={C.blue} />
        {bar(1.92, 2.86, 1.74, C.ink, 0.55, 2.4, "t1")}
        {bar(1.92, 2.5, 1.52, C.ink, 0.25, 2, "t2")}
        {bar(1.92, 2.62, 1.12, C.blue, 0.9, 3, "pr")}
        {bar(1.92, 2.8, 0.86, C.ink, 0.2, 2, "t3")}
        <polygon points={rect(1.92, 0.3, 2.86, 0.58)} fill={C.blueWash} stroke={C.blue} strokeWidth={1} />
      </g>
    );
  }

  if (i === 4) {
    // Phone ringing at night: ripples on the ground, a crescent moon.
    const ph = { x: -0.6, y: 0.3, w: 1.3, d: 0.12, h: 2.3 };
    const F = (u: number, v: number) => P(ph.x + u, ph.y + ph.d, v);
    const [gx, gy] = P(0.05, 0.36, 0);
    const [mx, my] = [cx - 2.4 * s, cy - 3.6 * s];
    const av = F(0.65, 1.58);
    return (
      <g>
        <g style={rise(on, reduced, d - 0.05, 0)}>
          <path
            d={`M${mx + 2},${my - 9} A9 9 0 1 0 ${mx + 7.5},${my + 6} A7.2 7.2 0 0 1 ${mx + 2},${my - 9} Z`}
            fill={C.top}
            stroke={C.ink}
            strokeOpacity={INK}
            strokeWidth={1}
            strokeLinejoin="round"
          />
          {[
            [mx + 16, my - 10, 2.6],
            [mx + 24, my + 2, 1.8],
          ].map(([x, y, k], j) => (
            <g key={j} stroke={C.ink} strokeOpacity={0.55} strokeWidth={1} strokeLinecap="round">
              <line x1={x - k} y1={y} x2={x + k} y2={y} />
              <line x1={x} y1={y - k} x2={x} y2={y + k} />
            </g>
          ))}
        </g>
        {!reduced &&
          [0, 1].map((k) => (
            <Plan key={k} tx={gx} ty={gy} s={s}>
              <g className={on ? "vp-ring" : undefined} style={{ opacity: 0, animationDelay: `${d + 0.6 + k * 1.3}s` }}>
                <circle r={1.25} fill="none" stroke={C.blue} strokeWidth={1.2} {...NS} />
              </g>
            </Plan>
          ))}
        {reduced && (
          <Plan tx={gx} ty={gy} s={s}>
            <circle r={1.5} fill="none" stroke={C.blueSoft} strokeOpacity={0.6} strokeWidth={1} {...NS} />
          </Plan>
        )}
        <g style={rise(on, reduced, d)}>
          <IsoBox x={ph.x} y={ph.y} w={ph.w} d={ph.d} h={ph.h} s={s} ox={cx} oy={cy} left={C.top} />
          <polygon points={pts([F(0.12, 0.32), F(1.18, 0.32), F(1.18, 2.12), F(0.12, 2.12)])} fill={C.bg} stroke={C.ink} strokeOpacity={0.35} strokeWidth={1} />
          <circle cx={av[0]} cy={av[1]} r={4.6} fill={C.top} stroke={C.ink} strokeOpacity={0.5} strokeWidth={1} />
          {[[0.36, 0.94, 1.18], [0.46, 0.84, 1.04]].map(([u0, u1, v], j) => {
            const [x1, y1] = F(u0, v);
            const [x2, y2] = F(u1, v);
            return <line key={j} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.ink} strokeOpacity={j ? 0.22 : 0.45} strokeWidth={1.6} strokeLinecap="round" />;
          })}
          <circle cx={F(0.36, 0.58)[0]} cy={F(0.36, 0.58)[1]} r={2.6} fill={C.dark} />
          <circle cx={F(0.94, 0.58)[0]} cy={F(0.94, 0.58)[1]} r={2.6} fill={C.blue} className={reduced || !on ? undefined : "vp-blink"} />
        </g>
      </g>
    );
  }

  // i === 5: desk calendar with one booked slot and a blue check.
  const cal = { x: -1.3, y: 0.0, w: 2.6, d: 0.3, h: 2.3 };
  const F = (u: number, v: number) => P(cal.x + u, cal.y + cal.d, v);
  const rect = (u0: number, v0: number, u1: number, v1: number) => pts([F(u0, v0), F(u1, v0), F(u1, v1), F(u0, v1)]);
  const cols = [0.24, 0.94, 1.64, 2.34];
  const rows = [0.24, 0.7, 1.16, 1.62];
  const [bdx, bdy] = P(cal.x + cal.w, cal.y + cal.d, cal.h);
  const badge = { x: bdx + 3, y: bdy - 6 };
  return (
    <g>
      <g style={rise(on, reduced, d)}>
        <IsoBox x={cal.x} y={cal.y} w={cal.w} d={cal.d} h={cal.h} s={s} ox={cx} oy={cy} left={C.top} />
        <polygon points={rect(0.12, 1.78, 2.48, 2.18)} fill={C.left} stroke={C.ink} strokeOpacity={0.3} strokeWidth={1} />
        {cols.map((u, k) => {
          const [x1, y1] = F(u, rows[0]);
          const [x2, y2] = F(u, rows[3]);
          return <line key={`c${k}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.ink} strokeOpacity={0.25} strokeWidth={1} />;
        })}
        {rows.map((v, k) => {
          const [x1, y1] = F(cols[0], v);
          const [x2, y2] = F(cols[3], v);
          return <line key={`r${k}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.ink} strokeOpacity={0.25} strokeWidth={1} />;
        })}
        {[0.6, 1.3, 2.0].map((u, k) => {
          const [x1, y1] = P(cal.x + u, cal.y + 0.15, cal.h - 0.1);
          return <line key={`ring${k}`} x1={x1} y1={y1} x2={x1} y2={y1 - 0.42 * s} stroke={C.ink} strokeOpacity={INK} strokeWidth={1.6} strokeLinecap="round" />;
        })}
      </g>
      <g style={rise(on, reduced, d + 0.3, 0)}>
        <polygon points={rect(0.94, 0.7, 1.64, 1.16)} fill={C.blueWash} stroke={C.blue} strokeWidth={1.2} />
      </g>
      <g style={rise(on, reduced, d + 0.4, 4)}>
        <circle cx={badge.x} cy={badge.y} r={9} fill={C.blue} />
        <path
          d={`M${badge.x - 4},${badge.y + 0.3} L${badge.x - 1.2},${badge.y + 3} L${badge.x + 4.2},${badge.y - 3}`}
          fill="none"
          stroke="#fff"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          style={reduced ? undefined : { strokeDashoffset: on ? 0 : 1, transition: `stroke-dashoffset .45s ease ${d + 0.7}s` }}
        />
      </g>
    </g>
  );
}

const STYLE = `
.vp-spin { animation: vp-spin 16s linear infinite; transform-origin: 0px 0px; }
.vp-scan { animation: vp-spin 5s linear infinite; transform-origin: 0px 0px; }
@keyframes vp-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.vp-flash { animation: vp-flash 1.2s ease-out 1 both; }
@keyframes vp-flash { 0% { opacity: 0; } 22% { opacity: .22; } 100% { opacity: 0; } }
.vp-ring { animation: vp-ring 2.6s ease-out infinite both; transform-origin: 0px 0px; }
@keyframes vp-ring { 0% { opacity: 0; transform: scale(.55); } 18% { opacity: .75; } 100% { opacity: 0; transform: scale(1.55); } }
.vp-blink { animation: vp-blink 1.3s ease-in-out infinite; }
@keyframes vp-blink { 0%,100% { opacity: 1; } 50% { opacity: .45; } }
.vp-pulse { animation: vp-travel ${PULSE_P}s linear infinite both; }
@keyframes vp-travel {
  0% { transform: translate(var(--vp-x0), var(--vp-y0)); opacity: 0; }
  6% { opacity: 1; }
  ${PULSE_TRAVEL * 100 - 6}% { opacity: 1; }
  ${PULSE_TRAVEL * 100}% { transform: translate(var(--vp-x1), var(--vp-y1)); opacity: 0; }
  100% { transform: translate(var(--vp-x1), var(--vp-y1)); opacity: 0; }
}
.vp-ping { animation: vp-ping ${PULSE_P}s ease-out infinite both; }
@keyframes vp-ping { 0% { opacity: 0; } 2% { opacity: 1; } 12% { opacity: 0; } 100% { opacity: 0; } }
`;

function PulseDefs() {
  return (
    <defs>
      <linearGradient id="vp-grad-h" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor={C.blue} stopOpacity="0" />
        <stop offset="1" stopColor={C.blue} stopOpacity="1" />
      </linearGradient>
      <linearGradient id="vp-grad-v" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={C.blue} stopOpacity="0" />
        <stop offset="1" stopColor={C.blue} stopOpacity="1" />
      </linearGradient>
    </defs>
  );
}

// ---------- Desktop ----------
const VB_W = 960;
const D_CX = [86, 238, 390, 542, 722, 874];
const D_S = 19;
const D_CY = 92;
const D_H = 162;
const D_HALF = 2 * PL * SQ * D_S; // plinth half width
const D_FRONT = D_CY + PL * D_S + 0.3 * D_S; // front vertex of plinth
const D_LINE = D_FRONT + 18;
const pct = (x: number) => `${((x / VB_W) * 100).toFixed(3)}%`;

function Desktop({ on, reduced }: { on: boolean; reduced: boolean }) {
  const x0 = D_CX[0] - D_HALF;
  const x1 = D_CX[5] + D_HALF;
  const loops = on && !reduced;
  const groups = [
    { a: D_CX[0] - D_HALF, b: D_CX[3] + D_HALF, kicker: "Studio AI", copy: "The shop window", side: "l" as const },
    { a: D_CX[4] - D_HALF, b: D_CX[5] + D_HALF, kicker: "Vini AI", copy: "The salesperson who never goes home", side: "r" as const },
  ];
  return (
    <div className="px-0 pb-8 pt-7">
      {/* Group brackets */}
      <div className="relative h-[84px]">
        <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${VB_W} 84`} preserveAspectRatio="none" aria-hidden="true">
          {groups.map((g, k) => (
            <g key={k} style={rise(on, reduced, T_BR[k], 0)} stroke={C.blue} strokeWidth={1} fill="none">
              <path d={`M${g.a},84 L${g.a},74 L${g.b},74 L${g.b},84`} strokeOpacity={0.45} vectorEffect="non-scaling-stroke" />
            </g>
          ))}
        </svg>
        {groups.map((g, k) => (
          <div
            key={k}
            className="absolute top-0 whitespace-nowrap"
            style={{
              ...(g.side === "l" ? { left: pct(g.a) } : { right: `${(100 - (g.b / VB_W) * 100).toFixed(3)}%` }),
              ...rise(on, reduced, T_BR[k] + 0.1),
            }}
          >
            <Label kicker={g.kicker} side={g.side}>
              {g.copy}
            </Label>
          </div>
        ))}
      </div>

      {/* Drawing */}
      <svg viewBox={`0 0 ${VB_W} ${D_H}`} className="block h-auto w-full overflow-visible" aria-hidden="true">
        <PulseDefs />
        {/* connector */}
        <line x1={x0} y1={D_LINE} x2={x1} y2={D_LINE} stroke={C.ink} strokeOpacity={0.14} strokeWidth={1} />
        <line
          x1={x0}
          y1={D_LINE}
          x2={x1}
          y2={D_LINE}
          stroke={C.ink}
          strokeOpacity={0.4}
          strokeWidth={1}
          pathLength={1}
          strokeDasharray={1}
          style={reduced ? undefined : { strokeDashoffset: on ? 0 : 1, transition: `stroke-dashoffset 3.1s cubic-bezier(.4,0,.3,1) .15s` }}
        />
        {loops && (
          <rect
            className="vp-pulse"
            x={0}
            y={D_LINE - 1}
            width={PULSE_L}
            height={2}
            rx={1}
            fill="url(#vp-grad-h)"
            style={
              {
                "--vp-x0": `${x0 - PULSE_L}px`,
                "--vp-x1": `${x1}px`,
                "--vp-y0": "0px",
                "--vp-y1": "0px",
                animationDelay: `${T_LOOP}s`,
              } as CSSProperties
            }
          />
        )}
        {D_CX.map((cx, i) => (
          <g key={`n${i}`}>
            <line x1={cx} y1={D_FRONT} x2={cx} y2={D_LINE} stroke={C.ink} strokeOpacity={0.3} strokeWidth={1} />
            <circle cx={cx} cy={D_LINE} r={3} fill={C.top} stroke={C.ink} strokeOpacity={0.55} strokeWidth={1} />
            <g style={rise(on, reduced, T_ST[i], 0)}>
              <circle cx={cx} cy={D_LINE} r={3} fill={C.top} stroke={C.blue} strokeWidth={1.2} />
            </g>
            {loops && (
              <circle
                className="vp-ping"
                cx={cx}
                cy={D_LINE}
                r={3}
                fill={C.blue}
                style={{ animationDelay: `${T_LOOP + PULSE_P * PULSE_TRAVEL * ((cx - x0 + PULSE_L) / (x1 - x0 + PULSE_L))}s` }}
              />
            )}
          </g>
        ))}
        {D_CX.map((cx, i) => (
          <g key={`s${i}`}>
            <Plinth cx={cx} cy={D_CY} s={D_S} />
            <StationDrawing i={i} ctx={{ cx, cy: D_CY, s: D_S, on, reduced }} />
          </g>
        ))}
      </svg>

      {/* Captions */}
      <div className="relative mt-3 h-[78px]">
        {D_CX.map((cx, i) => (
          <div
            key={i}
            className="absolute top-0 -translate-x-1/2 text-center"
            style={{ left: pct(cx), width: pct(146) }}
          >
            <div style={rise(on, reduced, T_ST[i] + 0.15)}>
              <div className="text-[11px] tracking-[0.12em] text-[#3847FF]">{String(i + 1).padStart(2, "0")}</div>
              <div className="mt-1 text-balance text-[13px] leading-[1.3] text-[#1C1D20] lg:text-[14px]">{CAPTIONS[i]}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="mx-auto mt-6 grid max-w-[880px] gap-3 px-4 lg:px-6" style={{ gridTemplateColumns: "minmax(max-content, 1.2fr) 1fr 1fr" }}>
        {CHIPS.map(([f, l], k) => (
          <div key={k} style={rise(on, reduced, T_CHIP[k])}>
            <Chip figure={f} className="h-full" style={{ flexDirection: "column", alignItems: "flex-start", gap: 6 }}>
              <span className="block text-balance">{l}</span>
            </Chip>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- Phone ----------
const M_S = 16;
const M_CX = 64;
const M_CAP = 132;
const M_ROW = 104;

function Phone({ w, on, reduced }: { w: number; on: boolean; reduced: boolean }) {
  const labA = 0;
  const cys = [104, 104 + M_ROW, 104 + 2 * M_ROW, 104 + 3 * M_ROW];
  const labB = cys[3] + 60;
  cys.push(labB + 112, labB + 112 + M_ROW);
  const H = cys[5] + 44;
  const loops = on && !reduced;
  const y0 = cys[0] - 30;
  const y1 = cys[5] + 34;
  const groups = [
    { top: labA, end: cys[3] + 22, kicker: "Studio AI", copy: "The shop window", k: 0 },
    { top: labB, end: cys[5] + 22, kicker: "Vini AI", copy: "The salesperson who never goes home", k: 1 },
  ];
  return (
    <div className="px-0 pb-6 pt-5">
      <div className="relative" style={{ height: H }}>
        <svg className="absolute left-0 top-0 overflow-visible" width={w} height={H} viewBox={`0 0 ${w} ${H}`} aria-hidden="true">
          <PulseDefs />
          {groups.map((g) => (
            <g key={g.k} style={rise(on, reduced, T_BR[g.k], 0)}>
              <path
                d={`M${M_CAP - 6},${g.top + 62} L${M_CAP - 12},${g.top + 62} L${M_CAP - 12},${g.end} L${M_CAP - 6},${g.end}`}
                fill="none"
                stroke={C.blue}
                strokeOpacity={0.4}
                strokeWidth={1}
              />
            </g>
          ))}
          <line x1={M_CX} y1={y0} x2={M_CX} y2={y1} stroke={C.ink} strokeOpacity={0.14} strokeWidth={1} />
          <line
            x1={M_CX}
            y1={y0}
            x2={M_CX}
            y2={y1}
            stroke={C.ink}
            strokeOpacity={0.4}
            strokeWidth={1}
            pathLength={1}
            strokeDasharray={1}
            style={reduced ? undefined : { strokeDashoffset: on ? 0 : 1, transition: `stroke-dashoffset 3.1s cubic-bezier(.4,0,.3,1) .15s` }}
          />
          {loops && (
            <rect
              className="vp-pulse"
              x={M_CX - 1}
              y={0}
              width={2}
              height={PULSE_L}
              rx={1}
              fill="url(#vp-grad-v)"
              style={
                {
                  "--vp-x0": "0px",
                  "--vp-x1": "0px",
                  "--vp-y0": `${y0 - PULSE_L}px`,
                  "--vp-y1": `${y1}px`,
                  animationDelay: `${T_LOOP}s`,
                } as CSSProperties
              }
            />
          )}
          {cys.map((cy, i) => (
            <g key={i}>
              <Plinth cx={M_CX} cy={cy} s={M_S} />
              <StationDrawing i={i} ctx={{ cx: M_CX, cy, s: M_S, on, reduced }} />
            </g>
          ))}
        </svg>

        {groups.map((g) => (
          <div key={g.k} className="absolute" style={{ top: g.top, left: M_CAP - 12, right: 8, ...rise(on, reduced, T_BR[g.k] + 0.1) }}>
            <Label kicker={g.kicker}>{g.copy}</Label>
          </div>
        ))}
        {cys.map((cy, i) => (
          <div key={i} className="absolute" style={{ top: cy - 22, left: M_CAP, right: 10 }}>
            <div style={rise(on, reduced, T_ST[i] + 0.15)}>
              <div className="text-[11px] tracking-[0.12em] text-[#3847FF]">{String(i + 1).padStart(2, "0")}</div>
              <div className="mt-1 text-[14px] leading-[1.35] text-[#1C1D20]">{CAPTIONS[i]}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-2 px-4">
        {CHIPS.map(([f, l], k) => (
          <div key={k} style={rise(on, reduced, T_CHIP[k])}>
            <Chip figure={f} style={{ flexDirection: "column", alignItems: "flex-start", gap: 5 }}>
              {l}
            </Chip>
          </div>
        ))}
      </div>
    </div>
  );
}

export function VisualProduct() {
  const { ref: viewRef, seen, reduced } = useInView<HTMLDivElement>();
  const { ref: widthRef, w } = useWidth<HTMLDivElement>();
  const on = seen || reduced;
  return (
    <div
      ref={(el) => {
        viewRef.current = el;
        widthRef.current = el;
      }}
      className="relative w-full"
      role="img"
      aria-label="One used car moves through six steps. Studio AI, the shop window: the car lands on the lot, staff shoot it on a phone, Spyne makes studio photos, a 360° spin and video the same day, and the car is listed on the website and marketplaces. Vini AI, the salesperson who never goes home: a buyer calls at 9 pm and Vini AI books the test drive. Time to list falls from 1–2 weeks to under 12 hours; cost per car from about $80 to $3–8; dealers answer 56% of sales calls (industry, H1 2026)."
    >
      <style>{STYLE}</style>
      {w === 0 ? <div style={{ height: 460 }} /> : w < 640 ? <Phone w={w} on={on} reduced={reduced} /> : <Desktop on={on} reduced={reduced} />}
    </div>
  );
}

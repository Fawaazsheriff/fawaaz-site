"use client";

import { useEffect, useId, useState, type CSSProperties } from "react";
import { C, IsoBox, Label, Chip, iso, useInView, useWidth } from "../kit";

// Figure 3: the dealer's software stack as five exploded isometric floors, with Spyne plugging
// into the tolled layers. Toll #1 (2024) reaches the photo layers; Toll #2 (2026) the CRM and DMS.

const LAYERS: { name: string; vendors: string }[] = [
  { name: "Marketplaces & website", vendors: "Autotrader, Cars.com, Dealer.com" },
  { name: "Listings & photos", vendors: "HomeNet" },
  { name: "Inventory & pricing", vendors: "vAuto" },
  { name: "Leads & appointments (CRM)", vendors: "VinSolutions" },
  { name: "Deals & service (DMS)", vendors: "Dealertrack · CDK · Tekion" },
];

const TOLLS = [
  {
    kicker: "Toll #1 · 2024",
    copy: "6–9 months of integration · photos flow in and out",
    figure: "0 → 1,200+",
    label: "US rooftops in 15 months",
    layers: [1, 2],
  },
  {
    kicker: "Toll #2 · 2026",
    copy: "Tekion (Apr), VinSolutions (Jun), CDK (Sep), Dealertrack (Oct)",
    figure: "115",
    label: "US dealers on Vini",
    layers: [3, 4],
  },
];

// Build-in timeline (seconds)
const T = {
  slab: (i: number) => 0.15 + i * 0.28,
  bracket: 1.75,
  cube: 2.1,
  cable: (t: number) => (t === 0 ? 2.65 : 4.05),
  glow: (t: number) => (t === 0 ? 3.25 : 4.65),
  card: (t: number) => (t === 0 ? 3.4 : 4.8),
  caption: 5.4,
  loop: 6.0,
};

const SW = 6; // slab width (x) in grid units
const SD = 6; // slab depth (y)
const SH = 0.5; // slab thickness
const K = 2.3; // Spyne cube size
const COS = Math.cos(Math.PI / 6);

export function VisualStack() {
  const { ref: wRef, w: measured } = useWidth<HTMLDivElement>();
  const { ref: vRef, seen, reduced } = useInView<HTMLDivElement>();
  const [loop, setLoop] = useState(false);
  const uid = useId().replace(/:/g, "");

  useEffect(() => {
    if (!seen || reduced) return;
    const t = setTimeout(() => setLoop(true), T.loop * 1000);
    return () => clearTimeout(t);
  }, [seen, reduced]);

  const w = measured || 944;
  const on = seen;
  const desktop = w >= 800;

  // Transition helpers ------------------------------------------------------
  const tr = (props: string, d: number, dur = 0.7) =>
    reduced ? "none" : props.split(",").map((p) => `${p.trim()} ${dur}s cubic-bezier(.2,.7,.2,1) ${d}s`).join(", ");
  const rise = (d: number, dy = 8): CSSProperties => ({
    opacity: on ? 1 : 0,
    transform: on ? "none" : `translateY(${dy}px)`,
    transition: tr("opacity, transform", d),
  });
  const fade = (d: number, dur = 0.7): CSSProperties => ({ opacity: on ? 1 : 0, transition: tr("opacity", d, dur) });

  // Geometry ----------------------------------------------------------------
  const pad = desktop ? 28 : w < 500 ? 16 : 24;
  const bracketW = desktop ? 30 : 26;
  let shiftX = 0;
  let labelW: number, cardsW = 0, s: number, gapPx: number, stackLeft: number, cardsX = 0;
  if (desktop) {
    labelW = w >= 900 ? 204 : 190;
    cardsW = Math.round(Math.min(292, Math.max(224, w * 0.31)));
    stackLeft = pad + bracketW + labelW + 22;
    cardsX = w - pad - cardsW;
    s = Math.min(20, (cardsX - 104 - stackLeft) / (2 * SW * COS + 2 * K * COS));
    gapPx = Math.max(60, 3 * s);
  } else {
    labelW = Math.round(Math.min(220, Math.max(126, w * 0.36)));
    stackLeft = pad + bracketW + labelW + 16;
    s = Math.min(17, (w - pad - 44 - stackLeft) / (2 * SW * COS));
    // centre the drawing when there is spare width
    shiftX = Math.max(0, (w - pad - 44 - stackLeft - 2 * SW * COS * s) / 2);
    stackLeft += shiftX;
    gapPx = labelW < 175 ? 74 : 58;
  }
  const gz = gapPx / s;
  const topPad = desktop ? 44 : 34;
  const ox = stackLeft + SD * COS * s; // iso origin x so the slab's left vertex sits at stackLeft
  const oy = topPad + (4 * gz + SH) * s;
  const stackRight = stackLeft + (SW + SD) * COS * s;
  const zOf = (i: number) => (4 - i) * gz;
  const P = (x: number, y: number, z: number): [number, number] => {
    const [a, b] = iso(x, y, z, s);
    return [a + ox, b + oy];
  };
  const leftV = (i: number) => P(0, SD, zOf(i) + SH / 2);
  const rightV = (i: number) => P(SW, 0, zOf(i) + SH / 2);
  const stackBottom = P(SW, SD, 0)[1];

  // Spyne cube
  const cubeHalfW = K * COS * s;
  let cx: number, cy: number;
  if (desktop) {
    cx = cardsX - 22 - cubeHalfW;
    cy = (rightV(1)[1] + rightV(4)[1]) / 2 + 6;
  } else {
    cx = stackRight + 22;
    cy = stackBottom + 26 + K * s;
  }
  const cubeBottom = cy + K * s;
  const svgH = desktop ? Math.max(stackBottom, cubeBottom + 30) + 28 : cubeBottom + 14;

  // Cables: index by layer (1..4)
  const cables = TOLLS.flatMap((t, ti) =>
    t.layers.map((li) => {
      const [px, py] = rightV(li);
      let d: string;
      if (desktop) {
        const qy = cy + (li - 2.5) * 5;
        const qx = cx;
        const dx = (qx - px) * 0.55;
        d = `M${px.toFixed(1)},${py.toFixed(1)} C${(px + dx).toFixed(1)},${py.toFixed(1)} ${(qx - dx).toFixed(1)},${qy.toFixed(1)} ${qx.toFixed(1)},${qy.toFixed(1)}`;
      } else {
        // channel to the right of the stack: lower layers run innermost so nothing crosses
        const chx = stackRight + 9 + (4 - li) * 6;
        const r = 7;
        d = `M${chx.toFixed(1)},${cy.toFixed(1)} L${chx.toFixed(1)},${(py + r).toFixed(1)} Q${chx.toFixed(1)},${py.toFixed(1)} ${(chx - r).toFixed(1)},${py.toFixed(1)} L${px.toFixed(1)},${py.toFixed(1)}`;
      }
      return { li, ti, d, px, py };
    })
  );

  const glowOn = (li: number) => {
    const ti = TOLLS.findIndex((t) => t.layers.includes(li));
    return ti;
  };

  // Cox bracket: listings, inventory and CRM (index 1..3); the marketplace layer is mixed (Cars.com is independent)
  const bx = pad + shiftX + bracketW - 8;
  const bTop = leftV(1)[1] - 22;
  const bBot = leftV(3)[1] + 24;

  const labelRight = stackLeft - 16;

  const cardBlock = (ti: number, style?: CSSProperties, className = "") => {
    const t = TOLLS[ti];
    return (
      <div key={ti} className={`flex flex-col items-start gap-2 ${className}`} style={style}>
        <div style={rise(T.card(ti))} className="w-full">
          <Label kicker={t.kicker} className="w-full">{t.copy}</Label>
        </div>
        <div style={rise(T.card(ti) + 0.18)}>
          <Chip figure={t.figure}>{t.label}</Chip>
        </div>
      </div>
    );
  };

  return (
    <div ref={wRef} className="vstack-root relative w-full" style={{ background: C.bg }} role="img" aria-label="The dealer software stack, top to bottom: marketplaces and website; listings and photos (HomeNet); inventory and pricing (vAuto); leads and appointments, the CRM (VinSolutions); deals and service, the DMS (Dealertrack, CDK, Tekion). Toll #1 in 2024: 6–9 months integrating listings and inventory, then 0 to 1,200+ US rooftops in 15 months. Toll #2 in 2026: CRM and DMS integrations with Tekion, VinSolutions, CDK and Dealertrack; Vini at 115 US dealers. Onboarding fell from weeks to 1–2 days.">
      <div ref={vRef} className="relative" style={{ height: desktop ? svgH + 58 : undefined }}>
        <div className="relative" style={{ height: svgH }}>
          <svg width={w} height={svgH} viewBox={`0 0 ${w} ${svgH}`} className="absolute left-0 top-0" aria-hidden="true">
            {/* ground plate under the stack */}
            <polygon
              points={[P(-0.8, -0.8, -0.9), P(SW + 0.8, -0.8, -0.9), P(SW + 0.8, SD + 0.8, -0.9), P(-0.8, SD + 0.8, -0.9)]
                .map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`)
                .join(" ")}
              fill="#ECEEF1"
              opacity={0.55}
            />

            {/* slabs: bottom first so upper floors sit in front */}
            {[4, 3, 2, 1, 0].map((i) => {
              const ti = glowOn(i);
              const z = zOf(i);
              return (
                <g
                  key={i}
                  style={{
                    opacity: on ? 1 : 0.22,
                    transform: on ? "none" : "translateY(-18px)",
                    transition: tr("opacity, transform", T.slab(i), 0.75),
                  }}
                >
                  <IsoBox x={0} y={0} z={z} w={SW} d={SD} h={SH} s={s} ox={ox} oy={oy} />
                  {/* inset rule on the top face, like a floor plate */}
                  <polygon
                    points={[P(0.5, 0.5, z + SH), P(SW - 0.5, 0.5, z + SH), P(SW - 0.5, SD - 0.5, z + SH), P(0.5, SD - 0.5, z + SH)]
                      .map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`)
                      .join(" ")}
                    fill="none"
                    stroke={C.ink}
                    strokeOpacity={0.14}
                    strokeWidth={1}
                  />
                  {ti >= 0 && (
                    <g style={fade(T.glow(ti), 0.9)}>
                      <IsoBox
                        x={0} y={0} z={z} w={SW} d={SD} h={SH} s={s} ox={ox} oy={oy}
                        top={C.blueWash} left="rgba(56,71,255,0.05)" right="rgba(56,71,255,0.07)" stroke={C.blue} strokeOpacity={0.85}
                      />
                    </g>
                  )}
                </g>
              );
            })}

            {/* leaders from labels to slabs */}
            {LAYERS.map((_, i) => {
              const [lx, ly] = leftV(i);
              return (
                <g key={i} style={fade(T.slab(i) + 0.25)}>
                  <line x1={labelRight + 6} y1={ly} x2={lx - 5} y2={ly} stroke={C.ink} strokeOpacity={0.35} strokeWidth={1} />
                  <circle cx={lx - 2} cy={ly} r={1.8} fill={C.ink} fillOpacity={0.55} />
                </g>
              );
            })}

            {/* Cox bracket */}
            <g style={fade(T.bracket)}>
              <path
                d={`M${bx + 6},${bTop} L${bx},${bTop} L${bx},${bBot} L${bx + 6},${bBot}`}
                fill="none"
                stroke={C.grey}
                strokeWidth={1}
              />
            </g>

            {/* cables (drawn under the cube so they plug into it) */}
            {cables.map((c) => (
              <g key={c.li}>
                <path id={`${uid}-c${c.li}`} d={c.d} fill="none" stroke={C.blueSoft} strokeOpacity={0.25} strokeWidth={4} pathLength={1}
                  strokeDasharray={1} strokeDashoffset={on ? 0 : 1}
                  style={{ transition: reduced ? "none" : `stroke-dashoffset 0.9s cubic-bezier(.45,0,.2,1) ${T.cable(c.ti) + (c.li % 2) * 0.12}s` }}
                />
                <path d={c.d} fill="none" stroke={C.blue} strokeWidth={1.4} strokeLinecap="round" pathLength={1}
                  strokeDasharray={1} strokeDashoffset={on ? 0 : 1}
                  style={{ transition: reduced ? "none" : `stroke-dashoffset 0.9s cubic-bezier(.45,0,.2,1) ${T.cable(c.ti) + (c.li % 2) * 0.12}s` }}
                />
                <g style={fade(T.cable(c.ti) + 0.8, 0.4)}>
                  <circle cx={c.px} cy={c.py} r={3.2} fill="#fff" stroke={C.blue} strokeWidth={1.4} />
                </g>
                {loop && (
                  <>
                    {[0, 1].map((dir) => (
                      <circle key={dir} r={2.3} fill={C.blue} opacity={0}>
                        <animateMotion
                          dur="3.6s"
                          begin={`${(c.li * 0.55 + dir * 1.8).toFixed(2)}s`}
                          repeatCount="indefinite"
                          keyPoints={dir ? "0;1" : "1;0"}
                          keyTimes="0;1"
                          calcMode="linear"
                        >
                          <mpath href={`#${uid}-c${c.li}`} />
                        </animateMotion>
                        <animate
                          attributeName="opacity"
                          values="0;0.9;0.9;0"
                          keyTimes="0;0.12;0.82;1"
                          dur="3.6s"
                          begin={`${(c.li * 0.55 + dir * 1.8).toFixed(2)}s`}
                          repeatCount="indefinite"
                        />
                      </circle>
                    ))}
                  </>
                )}
              </g>
            ))}

            {/* Spyne cube */}
            <g style={{ ...rise(T.cube, 16) }}>
              <polygon
                points={[[-1, -1], [1, -1], [1, 1], [-1, 1]]
                  .map(([a, b]) => iso(a * (K / 2 + 0.6), b * (K / 2 + 0.6), -K / 2, s))
                  .map(([a, b]) => `${(a + cx).toFixed(1)},${(b + cy).toFixed(1)}`)
                  .join(" ")}
                fill="#ECEEF1"
                opacity={0.6}
              />
              <IsoBox x={-K / 2} y={-K / 2} z={-K / 2} w={K} d={K} h={K} s={s} ox={cx} oy={cy} stroke={C.blue} strokeOpacity={0.95} />
              <polygon
                points={[[-K / 2 + 0.45, -K / 2 + 0.45], [K / 2 - 0.45, -K / 2 + 0.45], [K / 2 - 0.45, K / 2 - 0.45], [-K / 2 + 0.45, K / 2 - 0.45]]
                  .map(([a, b]) => iso(a, b, K / 2, s))
                  .map(([a, b]) => `${(a + cx).toFixed(1)},${(b + cy).toFixed(1)}`)
                  .join(" ")}
                fill={C.blueWash}
                stroke={C.blue}
                strokeOpacity={0.5}
                strokeWidth={1}
              />
            </g>
          </svg>

          {/* layer labels */}
          {LAYERS.map((l, i) => {
            const [, ly] = leftV(i);
            return (
              <div
                key={i}
                className="absolute text-right"
                style={{ left: labelRight - labelW, width: labelW, top: ly, transform: "translateY(-50%)" }}
              >
                <div style={rise(T.slab(i) + 0.2, 6)}>
                  <div className={`${desktop ? "text-[15px]" : "text-[13px]"} leading-[1.25] text-[#1C1D20]`}>{l.name}</div>
                  <div className={`${desktop ? "text-[13px]" : "text-[12px]"} mt-[2px] leading-[1.3] text-[#5a5d63]`}>{l.vendors}</div>
                </div>
              </div>
            );
          })}

          {/* Cox tag, set vertically along the bracket */}
          <div
            className="absolute whitespace-nowrap text-[11px] uppercase tracking-[0.12em] text-[#767676]"
            style={{
              left: bx - 9,
              top: (bTop + bBot) / 2,
              transform: "translate(-50%, -50%) rotate(-90deg)",
              ...fade(T.bracket),
            }}
          >
            Owned by Cox Automotive
          </div>

          {/* Spyne name */}
          <div
            className="absolute text-[14px] font-medium tracking-[-0.005em] text-[#3847FF]"
            style={
              desktop
                ? { left: cx, top: cy + K * s + 10, transform: "translateX(-50%)", ...fade(T.cube + 0.3) }
                : { left: cx - cubeHalfW - 12, top: cy, transform: "translate(-100%, -50%)", ...fade(T.cube + 0.3) }
            }
          >
            Spyne
          </div>

          {/* toll cards (desktop: right column) */}
          {desktop && (
            <>
              {cardBlock(0, { position: "absolute", left: cardsX, width: cardsW, top: topPad - 14 })}
              {cardBlock(1, { position: "absolute", left: cardsX, width: cardsW, bottom: 6 })}
            </>
          )}
        </div>

        {!desktop && (
          <div className={`grid gap-4 px-4 pt-6 ${w >= 560 ? "grid-cols-2 px-6" : "grid-cols-1"}`} style={{ paddingLeft: pad, paddingRight: pad }}>
            {cardBlock(0)}
            {cardBlock(1)}
          </div>
        )}

        {/* caption */}
        <div
          className={`${desktop ? "absolute bottom-0 left-0 right-0" : "relative pb-6 pt-6"} flex items-center gap-3`}
          style={{ paddingLeft: pad, paddingRight: pad, ...(desktop ? { height: 58 } : {}), ...rise(T.caption, 6) }}
        >
          <span className="h-px w-6 shrink-0 bg-[#3847FF]" aria-hidden="true" />
          <span className={`${desktop ? "text-[15px]" : "text-[14px]"} leading-[1.35] text-[#1C1D20]`}>Onboarding fell from weeks to 1–2 days.</span>
        </div>
      </div>
    </div>
  );
}

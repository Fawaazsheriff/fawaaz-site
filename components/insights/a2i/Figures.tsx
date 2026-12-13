"use client";

// America to India #1: the seven animated figures. Same language as the Spyne figures:
// light-grey stage, ink line drawings, one blue accent, white annotation cards with a blue rule.
import type { CSSProperties, ReactNode } from "react";
import { C, Label, useInView, useWidth } from "../kit";

const EASE = "cubic-bezier(.2,.7,.2,1)";
function anim(seen: boolean, reduced: boolean, delay: number, hidden: CSSProperties, dur = 0.8): CSSProperties {
  if (reduced) return {};
  return seen ? { transition: `all ${dur}s ${EASE} ${delay}s` } : { ...hidden, transition: "none" };
}
const fadeUp = (seen: boolean, reduced: boolean, delay: number) => anim(seen, reduced, delay, { opacity: 0, transform: "translateY(10px)" });

function Stage({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`px-5 py-6 md:px-8 md:py-8 ${className}`}>{children}</div>;
}
function Kicker({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`text-[11px] uppercase tracking-[0.12em] text-[#767676] md:text-[12px] ${className}`}>{children}</p>;
}
function Stat({ fig, children, style }: { fig: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <div className="border-l-2 border-[#3847FF] bg-white px-4 py-3 shadow-[0_2px_10px_rgba(0,0,0,0.06)]" style={style}>
      <p className="text-[22px] font-medium leading-none tracking-[-0.02em] text-[#3847FF] md:whitespace-nowrap md:text-[30px]">{fig}</p>
      <p className="mt-2 text-[13px] leading-[1.35] text-[#1C1D20] md:text-[14px]">{children}</p>
    </div>
  );
}

/* ================================================================ Figure 1: the clock */
const CLOCK = [
  { d: "Now", t: "Dec 2026" },
  { d: "Jun 2027", t: "Claude automates 50% of AI research" },
  { d: "Nov 2027", t: "95%" },
  { d: "End-2027", t: "Superhuman AI researchers (plausible)" },
  { d: "2028", t: "‘A civilization of alien geniuses’ (barring a ban)" },
];

export function VisualClock() {
  const { ref, seen, reduced } = useInView<HTMLDivElement>(0.3);
  const { ref: wref, w } = useWidth<HTMLDivElement>();
  const phone = w > 0 && w < 600;
  const X = (v: number) => `${(v / 7) * 100}%`;
  const grow = (d: number, to: number, from = 0): CSSProperties => ({
    left: X(from),
    width: seen || reduced ? `${((to - from) / 7) * 100}%` : "0%",
    transition: reduced ? undefined : `width 1.1s ${EASE} ${d}s`,
  });
  return (
    <div ref={ref}>
      <Stage>
        <div ref={wref}>
          <Kicker>Years of 2024-pace progress in 2027</Kicker>
          <div className="relative mt-5">
            <p className="text-[13px] text-[#5a5d63] md:text-[14px]">Market pricing: 0.3–0.6 years</p>
            <div className="relative mt-2 h-4">
              <div className="absolute -bottom-2 -top-2 border-l border-dashed border-[#9AA1AB]" style={{ left: X(1) }} aria-hidden="true" />
              <div className="absolute top-0 h-4 rounded-[2px] bg-[#B8BEC7]" style={grow(0.2, 0.3)} />
              <div className="absolute top-0 h-4 rounded-[2px] bg-[#B8BEC7]/45" style={grow(0.45, 0.6, 0.3)} />
            </div>
            <p className="mt-5 text-[13px] font-medium text-[#3847FF] md:text-[14px]">Letter’s median: 3.0 years (range 1.8–6.2)</p>
            <div className="relative mt-2 h-5">
              <div className="absolute -bottom-3 -top-2 border-l border-dashed border-[#9AA1AB]" style={{ left: X(1) }} aria-hidden="true" />
              <div className="absolute top-0 h-5 rounded-[2px] bg-[#3847FF]" style={grow(0.6, 3.0)} />
              <div className="absolute top-1/2 h-px bg-[#1C1D20]" style={{ ...grow(1.4, 6.2, 1.8) }} />
              {[1.8, 6.2].map((v) => (
                <div key={v} className="absolute top-0 h-5 w-px bg-[#1C1D20]" style={{ left: X(v), ...anim(seen, reduced, 1.9, { opacity: 0 }) }} />
              ))}
            </div>
            <div className="relative mt-3 h-6 border-t border-[#cfd3da]">
              {Array.from({ length: 8 }, (_, v) => (
                <span key={v} className="absolute top-1 -translate-x-1/2 text-[11px] tabular-nums text-[#767676]" style={{ left: X(v) }}>{v}</span>
              ))}
            </div>
            <p className="mt-1 text-[12px] text-[#5a5d63]" style={{ paddingLeft: `calc(${X(1)} - 4px)` }}>
              ┆ 1 = a normal 2024-pace year
            </p>
          </div>

          {/* the dates */}
          {phone ? (
            <ol className="relative mt-8 space-y-4 border-l border-[#3847FF]/40 pl-5">
              {CLOCK.map((n, i) => (
                <li key={n.d} className="relative" style={fadeUp(seen, reduced, 1.6 + i * 0.25)}>
                  <span className={`absolute -left-[26px] top-[5px] h-[11px] w-[11px] rounded-full border-2 ${i ? "border-[#3847FF] bg-[#3847FF]" : "border-[#9AA1AB] bg-white"}`} />
                  <p className="text-[13px] font-medium text-[#3847FF]">{n.d}</p>
                  <p className="text-[14px] leading-[1.35] text-[#1C1D20]">{n.t}</p>
                </li>
              ))}
            </ol>
          ) : (
            <div className="relative mt-10">
              <div className="absolute left-0 right-0 top-[6px] h-px origin-left bg-[#3847FF]" style={anim(seen, reduced, 1.4, { transform: "scaleX(0)" }, 1.4)} />
              <ol className="relative grid grid-cols-5 gap-3">
                {CLOCK.map((n, i) => (
                  <li key={n.d} className="flex flex-col items-center text-center" style={fadeUp(seen, reduced, 1.6 + i * 0.3)}>
                    <span className={`h-[13px] w-[13px] rounded-full border-2 ${i ? "border-[#3847FF] bg-[#3847FF] shadow-[0_0_0_5px_rgba(56,71,255,0.14)]" : "border-[#9AA1AB] bg-white"}`} />
                    <p className="mt-3 text-[13px] font-medium text-[#3847FF] md:text-[14px]">{n.d}</p>
                    <p className="mt-1 text-[13px] leading-[1.35] text-[#1C1D20] md:text-[14px]">{n.t}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}
          <Label kicker="Order of falls" className="mt-8" style={fadeUp(seen, reduced, 3.2)}>
            maths → code (6–9 months later) → office work (12–18 months later)
          </Label>
        </div>
      </Stage>
    </div>
  );
}

/* ================================================================ Figure 2: jet-engine economics */
function Engine({ on, reduced }: { on: boolean; reduced: boolean }) {
  const ink = { stroke: C.ink, strokeOpacity: 0.72, strokeWidth: 1.2, fill: "none", strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const blue = { stroke: C.blue, strokeWidth: 1.6, fill: "none", strokeLinecap: "round" as const };
  const flow = (y: number, k: number) => (
    <path key={y} d={`M40 ${y} H 330`} stroke={C.blue} strokeOpacity={0.5} strokeWidth={1.2} strokeDasharray="6 10" fill="none">
      {on && !reduced && <animate attributeName="stroke-dashoffset" from="0" to="-32" dur={`${0.9 + k * 0.15}s`} repeatCount="indefinite" />}
    </path>
  );
  return (
    <svg viewBox="0 0 360 200" className="h-auto w-full" role="img" aria-label="A jet engine in cutaway: fan, compressor, combustor, turbine and exhaust">
      {/* nacelle */}
      <path d="M38 22 C 120 14, 240 22, 300 52" {...ink} strokeWidth={1.6} />
      <path d="M38 178 C 120 186, 240 178, 300 148" {...ink} strokeWidth={1.6} />
      <ellipse cx={38} cy={100} rx={12} ry={78} {...ink} strokeWidth={1.6} fill="#fff" fillOpacity={0.6} />
      {/* bypass air */}
      {[44, 156].map((y, k) => flow(y, k))}
      {/* fan */}
      <line x1={66} y1={30} x2={66} y2={170} {...ink} strokeWidth={1.6} />
      {Array.from({ length: 13 }, (_, i) => 36 + i * 10.6).map((y) => (
        <line key={y} x1={60} y1={y - 4} x2={72} y2={y + 4} {...ink} />
      ))}
      <path d="M44 100 C 46 86, 58 80, 66 80 M44 100 C 46 114, 58 120, 66 120" {...ink} strokeWidth={1.4} />
      {/* core casing */}
      <path d="M100 68 L 180 76 L 290 76 M100 132 L 180 124 L 290 124" {...ink} strokeWidth={1.4} />
      {/* compressor stages */}
      {Array.from({ length: 9 }, (_, i) => 110 + i * 8).map((x, i) => (
        <g key={x}>
          <line x1={x} y1={70 + i * 0.8} x2={x} y2={92} {...ink} />
          <line x1={x} y1={108} x2={x} y2={130 - i * 0.8} {...ink} />
        </g>
      ))}
      {/* combustor: the blue core */}
      <rect x={190} y={80} width={34} height={14} rx={3} {...blue} fill={C.blueWash} />
      <rect x={190} y={106} width={34} height={14} rx={3} {...blue} fill={C.blueWash} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <line x1={236 + i * 11} y1={78} x2={236 + i * 11} y2={94} {...blue} />
          <line x1={236 + i * 11} y1={106} x2={236 + i * 11} y2={122} {...blue} />
        </g>
      ))}
      {/* shaft + exhaust cone */}
      <line x1={70} y1={100} x2={300} y2={100} {...ink} strokeOpacity={0.45} />
      <path d="M282 86 L 338 100 L 282 114" {...ink} strokeWidth={1.4} />
      {flow(100, 2)}
    </svg>
  );
}

const ENGINE_STATS: [string, string][] = [
  ["86%", "inference gross margin (42–43% after training compute)"],
  ["$23.7B", "revenue per GW of compute, vs OpenAI’s $11.1B"],
  [">80%", "of Q3 revenue from models under six months old"],
  ["$81B vs $50B", "run-rate: Anthropic (31 Oct) vs OpenAI (30 Sep)"],
];

export function VisualEngine() {
  const { ref, seen, reduced } = useInView<HTMLDivElement>(0.3);
  const { ref: wref, w } = useWidth<HTMLDivElement>();
  const phone = w > 0 && w < 640;
  const stat = (i: number) => (
    <Stat key={i} fig={ENGINE_STATS[i][0]} style={fadeUp(seen, reduced, 0.5 + i * 0.25)}>{ENGINE_STATS[i][1]}</Stat>
  );
  return (
    <div ref={ref}>
      <Stage>
        <div ref={wref}>
          {phone ? (
            <>
              <div style={anim(seen, reduced, 0, { opacity: 0 })}><Engine on={seen} reduced={reduced} /></div>
              <div className="mt-5 grid grid-cols-2 gap-3">{[0, 1, 2, 3].map(stat)}</div>
            </>
          ) : (
            <div className="grid grid-cols-[1fr_1.35fr_1fr] items-center gap-5">
              <div className="space-y-4">{stat(0)}{stat(1)}</div>
              <div style={anim(seen, reduced, 0, { opacity: 0, transform: "scale(.96)" })}><Engine on={seen} reduced={reduced} /></div>
              <div className="space-y-4">{stat(2)}{stat(3)}</div>
            </div>
          )}
          <Label kicker="Path to $1T by end-2027" className="mt-7" style={fadeUp(seen, reduced, 1.6)}>
            2–3% of the $30T white-collar wage bill, or 50,000 people × $20M a year
          </Label>
        </div>
      </Stage>
    </div>
  );
}

/* ================================================================ Figure 3: the $6.8T grid */
const GRID: { name: string; run: string; eb: string; v: number[]; best?: boolean }[] = [
  { name: "No pacing (reference)", run: "$1.2T", eb: "$420B", v: [6.3, 10.5, 14.7] },
  { name: "Pacing (letter’s best guess)", run: "$780B", eb: "$273B", v: [4.1, 6.8, 9.6], best: true },
  { name: "Heavy pacing", run: "$420B", eb: "$147B", v: [2.2, 3.7, 5.1] },
  { name: "Buyside consensus", run: "$200B", eb: "$70B", v: [1.1, 1.8, 2.5] },
];

function cellStyle(v: number, ring: boolean): CSSProperties {
  const t = v / 14.7;
  return {
    background: `rgba(56,71,255,${(0.07 + 0.78 * t).toFixed(3)})`,
    color: t > 0.5 ? "#fff" : "#1C1D20",
    outline: v >= 5 ? "1.5px dashed rgba(28,29,32,0.85)" : undefined,
    outlineOffset: v >= 5 ? "-6px" : undefined,
    boxShadow: ring ? "0 0 0 3px #fff, 0 0 0 5px #3847FF, 0 0 22px rgba(56,71,255,0.45)" : undefined,
  };
}

export function VisualGrid() {
  const { ref, seen, reduced } = useInView<HTMLDivElement>(0.3);
  const { ref: wref, w } = useWidth<HTMLDivElement>();
  const phone = w > 0 && w < 560;
  return (
    <div ref={ref}>
      <Stage>
       <div ref={wref}>
        <p className="max-w-[640px] text-[13px] leading-[1.5] text-[#5a5d63] md:text-[14px]" style={fadeUp(seen, reduced, 0)}>
          <span className="font-medium text-[#1C1D20]">Pacing</span> = deliberate slowing of AI for safety (regulation, lab deals, pauses). The letter calls some pacing almost certain.
        </p>
        {phone ? (
          <div className="mt-5 space-y-5">
            {GRID.map((r, ri) => (
              <div key={r.name} style={fadeUp(seen, reduced, 0.3 + ri * 0.2)}>
                <p className={`text-[14px] ${r.best ? "font-medium text-[#3847FF]" : "text-[#1C1D20]"}`}>{r.name}</p>
                <p className="mt-[2px] text-[12px] text-[#5a5d63]">Run-rate, Dec 2027 {r.run} · EBITDA at 35% {r.eb}</p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {r.v.map((v, ci) => (
                    <div key={ci} className="rounded-[3px] py-2 text-center" style={cellStyle(v, !!r.best && ci === 1)}>
                      <p className="text-[10px] uppercase tracking-[0.08em] opacity-80">{["15x", "25x", "35x"][ci]}</p>
                      <p className="text-[17px] font-medium tabular-nums">${v.toFixed(1)}T</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[560px] border-separate border-spacing-[5px] text-[13px] md:text-[14px]">
            <thead>
              <tr className="text-[11px] uppercase tracking-[0.08em] text-[#767676]">
                <th className="text-left font-normal" />
                <th className="px-1 pb-1 text-center font-normal leading-[1.3]">Run-rate, Dec 2027</th>
                <th className="px-1 pb-1 text-center font-normal leading-[1.3]">EBITDA at 35%</th>
                {["15x", "25x", "35x"].map((m) => (
                  <th key={m} className="pb-1 text-center text-[13px] font-medium tracking-normal text-[#3847FF]">{m}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {GRID.map((r, ri) => (
                <tr key={r.name}>
                  <td className={`py-2 pr-2 leading-[1.3] ${r.best ? "font-medium text-[#3847FF]" : "text-[#1C1D20]"}`}>{r.name}</td>
                  <td className="text-center tabular-nums text-[#3d3f45]">{r.run}</td>
                  <td className="text-center tabular-nums text-[#3d3f45]">{r.eb}</td>
                  {r.v.map((v, ci) => {
                    const t = v / 14.7;
                    const ring = r.best && ci === 1;
                    return (
                      <td
                        key={ci}
                        className="relative h-[54px] rounded-[3px] text-center text-[16px] font-medium tabular-nums md:text-[18px]"
                        style={{
                          background: `rgba(56,71,255,${(0.07 + 0.78 * t).toFixed(3)})`,
                          color: t > 0.5 ? "#fff" : "#1C1D20",
                          outline: v >= 5 ? "1.5px dashed rgba(28,29,32,0.85)" : undefined,
                          outlineOffset: v >= 5 ? "-6px" : undefined,
                          boxShadow: ring ? "0 0 0 3px #fff, 0 0 0 5px #3847FF, 0 0 22px rgba(56,71,255,0.45)" : undefined,
                          ...anim(seen, reduced, 0.35 + ci * 0.25 + ri * 0.08, { opacity: 0, transform: "scale(.92)" }, 0.6),
                        }}
                      >
                        ${v.toFixed(1)}T
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
        <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-start md:justify-between" style={fadeUp(seen, reduced, 1.6)}>
          <p className="flex items-start gap-3 text-[14px] font-medium leading-[1.4] text-[#3847FF] md:max-w-[460px]">
            <span className="mt-[2px] inline-block h-[16px] w-[26px] shrink-0 rounded-[3px] border-2 border-[#3847FF]" aria-hidden="true" />
            Letter’s best guess at 25x = ~1.4x Apple, ~7x Anthropic’s ~$1T IPO value
          </p>
          <p className="flex items-center gap-3 text-[13px] text-[#1C1D20]">
            <span className="inline-block h-[16px] w-[26px] shrink-0 rounded-[3px] border-[1.5px] border-dashed border-[#1C1D20]" aria-hidden="true" />
            Above Apple today (~$5T)
          </p>
        </div>
        <p className="mt-4 text-[12px] leading-[1.5] text-[#767676]">
          35% EBITDA margin and the multiples are my assumptions. My arithmetic on the letter’s forecasts, not a target price.
        </p>
       </div>
      </Stage>
    </div>
  );
}

/* ================================================================ Figure 4: the sequence of bets */
const BETS: { n: string; t: string; exit?: boolean; next?: boolean; bench?: boolean; star?: boolean }[] = [
  { n: "Nvidia", t: "+5% in two years · the benchmark", bench: true },
  { n: "Power", t: "Gas turbines €50 → €120, sold when priced in · then fuel cells $65 → $345 peak", exit: true },
  { n: "Memory", t: "SK Hynix at ~1x book → 16x · trimmed 41.9% → 3.9% of the long book before the fall", exit: true },
  { n: "Optics", t: "Chip compute 3.1x vs chip-to-chip links 1.5x every two years → laser demand 5x+" },
  { n: "Labs", t: "Anthropic $60B → ~$1T at IPO", star: true },
  { n: "Spot compute", t: "H100 per hour: $1–2 → $5–10 → $100s?", next: true },
  { n: "Robotics", t: "ChatGPT moment, late 2027", next: true },
];

function BetNode({ b, on }: { b: (typeof BETS)[number]; on: boolean }) {
  if (b.bench) return <span className="block h-[13px] w-[13px] rounded-full border-2 border-[#9AA1AB] bg-white" />;
  if (b.next) return <span className="block h-[13px] w-[13px] rounded-full border-2 border-dashed border-[#3847FF] bg-white" />;
  if (b.star)
    return (
      <span className="relative block h-[17px] w-[17px] rounded-full bg-[#3847FF] shadow-[0_0_0_6px_rgba(56,71,255,0.16)]">
        {on && <span className="absolute inset-0 animate-ping rounded-full bg-[#3847FF]/40 motion-reduce:hidden" />}
      </span>
    );
  return <span className="block h-[13px] w-[13px] rounded-full bg-[#3847FF]" />;
}
function ExitTag() {
  return <span className="whitespace-nowrap rounded-full border border-[#3847FF]/40 bg-white px-2 py-[2px] text-[10.5px] text-[#3847FF]">↑ Exit when priced in</span>;
}

export function VisualBets() {
  const { ref, seen, reduced } = useInView<HTMLDivElement>(0.25);
  const { ref: wref, w } = useWidth<HTMLDivElement>();
  const phone = w > 0 && w < 700;
  return (
    <div ref={ref}>
      <Stage>
        <div ref={wref}>
          {phone ? (
            <ol className="relative space-y-5 pl-7">
              <span className="absolute bottom-2 left-[6px] top-2 w-px bg-[#3847FF]/50" aria-hidden="true" />
              {BETS.map((b, i) => (
                <li key={b.n} className="relative" style={fadeUp(seen, reduced, 0.2 + i * 0.22)}>
                  <span className="absolute -left-7 top-[3px]"><BetNode b={b} on={seen} /></span>
                  <p className="flex flex-wrap items-center gap-2">
                    <span className={`text-[15px] font-medium ${b.bench ? "text-[#767676]" : "text-[#3847FF]"}`}>{b.n}</span>
                    {b.exit && <ExitTag />}
                    {b.next && i === 5 && <span className="text-[11px] text-[#767676]">Next, per the letter</span>}
                  </p>
                  <p className="mt-1 text-[14px] leading-[1.4] text-[#1C1D20]">{b.t}</p>
                </li>
              ))}
            </ol>
          ) : (
            <div className="relative pt-9">
              <div className="absolute left-0 top-[42px] h-px w-[71%] origin-left bg-[#3847FF]" style={anim(seen, reduced, 0.1, { transform: "scaleX(0)" }, 1.8)} />
              <div className="absolute right-0 top-[42px] w-[29%] border-t border-dashed border-[#3847FF]" style={anim(seen, reduced, 1.7, { opacity: 0 })} />
              <span className="absolute right-[7%] top-[14px] text-[11px] text-[#767676]" style={anim(seen, reduced, 1.9, { opacity: 0 })}>Next, per the letter</span>
              <ol className="relative grid grid-cols-7 gap-3">
                {BETS.map((b, i) => (
                  <li key={b.n} className="relative flex flex-col items-center text-center" style={fadeUp(seen, reduced, 0.2 + i * 0.24)}>
                    {b.exit && <span className="absolute -top-9"><ExitTag /></span>}
                    <span className="flex h-[17px] items-center"><BetNode b={b} on={seen} /></span>
                    <p className={`mt-3 text-[14px] font-medium ${b.bench ? "text-[#767676]" : "text-[#3847FF]"}`}>{b.n}</p>
                    <p className="mt-1 text-[12.5px] leading-[1.4] text-[#1C1D20]">{b.t}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}
          <Label kicker="The rule" className="mt-8" style={fadeUp(seen, reduced, 2.2)}>
            Exit when the market prices in the thesis. Conviction on the theme, discipline on each bet.
          </Label>
        </div>
      </Stage>
    </div>
  );
}

/* ================================================================ Figure 5: the $1 robot crossover */
export function VisualRobot() {
  const { ref, seen, reduced } = useInView<HTMLDivElement>(0.3);
  const { ref: wref, w } = useWidth<HTMLDivElement>();
  const phone = w > 0 && w < 640;
  // chart space: x 0..100, y = dollars 0..30 mapped to 100..0
  const Y = (v: number) => 100 - (v / 30) * 100;
  const pts = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    return `${(t * 100).toFixed(2)},${Y(22 * Math.pow(1 / 22, t)).toFixed(2)}`;
  }).join(" ");
  const tp = Math.log(11) / Math.log(22);
  const pos = (x: number, v: number): CSSProperties => ({ left: `${x}%`, top: `${Y(v)}%` });
  const steps = ["AI coach + smart glasses: unskilled → skilled", "Robots build robots", "From 2028: AI designs the chips, robots build the datacentres"];
  return (
    <div ref={ref}>
      <Stage>
        <div ref={wref}>
          <div className={phone ? "" : "grid grid-cols-[1fr_200px] gap-6"}>
            <div>
              <Kicker>US$ per hour</Kicker>
              <div className="relative ml-8 mr-1 mt-3 h-[230px] md:h-[270px]">
                {/* y axis */}
                {[0, 10, 20, 30].map((v) => (
                  <span key={v} className="absolute -left-8 -translate-y-1/2 text-[11px] tabular-nums text-[#767676]" style={{ top: `${Y(v)}%` }}>${v}</span>
                ))}
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
                  <line x1={0} y1={100} x2={100} y2={100} stroke={C.ink} strokeOpacity={0.45} vectorEffect="non-scaling-stroke" />
                  <line x1={0} y1={0} x2={0} y2={100} stroke={C.ink} strokeOpacity={0.3} vectorEffect="non-scaling-stroke" />
                  {[25, 19].map((v) => (
                    <line key={v} x1={0} y1={Y(v)} x2={100} y2={Y(v)} stroke={C.grey} strokeWidth={1.4} strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
                  ))}
                  <rect x={0} y={Y(2)} width={100} height={Y(1) - Y(2)} fill={C.blue} fillOpacity={0.14} />
                </svg>
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 h-full w-full overflow-visible"
                  aria-hidden="true"
                  style={reduced ? undefined : { clipPath: seen ? "inset(-10% -2% -10% -2%)" : "inset(-10% 102% -10% -2%)", transition: `clip-path 1.8s ${EASE} 0.3s` }}
                >
                  <polyline points={pts} fill="none" stroke={C.blue} strokeWidth={2.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                </svg>
                {/* end points and parity */}
                <span className="absolute h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#3847FF]" style={pos(0, 22)} />
                <span className="absolute h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#3847FF]" style={pos(100, 1)} />
                <span className="absolute -translate-x-1/2 -translate-y-1/2" style={{ ...pos(tp * 100, 2), ...anim(seen, reduced, 2.0, { opacity: 0 }) }}>
                  <span className="block h-[14px] w-[14px] rounded-full bg-[#3847FF] shadow-[0_0_0_8px_rgba(56,71,255,0.18)]" />
                </span>
                <span className="absolute text-[13px] font-medium text-[#3847FF]" style={{ left: `${tp * 100 + 2}%`, top: `${Y(2) - 15}%`, ...anim(seen, reduced, 2.1, { opacity: 0 }) }}>Parity</span>
                {/* labels */}
                {!phone && <span className="absolute left-[3%] max-w-[78%] text-[12px] font-medium leading-[1.3] text-[#3847FF] md:text-[13px]" style={{ top: `${Y(29.4)}%` }}>$22 · robot today (at a quarter of human speed)</span>}
                <span className="absolute right-0 -translate-y-full pb-[2px] text-[11px] text-[#5a5d63] md:text-[12px]" style={{ top: `${Y(25)}%` }}>US welder $25</span>
                <span className="absolute right-0 -translate-y-full pb-[2px] text-[11px] text-[#5a5d63] md:text-[12px]" style={{ top: `${Y(19)}%` }}>US warehouse labourer $19</span>
                <span className="absolute left-[30%] text-[11px] italic text-[#767676]" style={{ top: `${Y(13.5)}%` }}>illustrative path between two points</span>
              </div>
              <div className="ml-8 mr-1 mt-2 flex justify-between text-[12px] text-[#3d3f45]">
                <span>Today</span>
                <span>At scale (late 2020s)</span>
              </div>
            </div>
            <div className={`flex flex-col gap-3 ${phone ? "mt-5" : "pt-7"}`}>
              {phone && <Label kicker="$22 · robot today" style={fadeUp(seen, reduced, 1.6)}>at a quarter of human speed</Label>}
              <Label kicker="$1 · robot at scale" style={fadeUp(seen, reduced, 1.8)}>at human speed</Label>
              <Label kicker="Indian factory worker, all-in" style={fadeUp(seen, reduced, 2.0)}>$1–2 (my estimate): the blue band</Label>
              <Label kicker="India’s opportunity" style={fadeUp(seen, reduced, 2.2)}>motors, actuators, precision parts, sensors, castings, machining</Label>
            </div>
          </div>
          <Kicker className="mt-8">AI upgrades workers before it replaces them</Kicker>
          <ol className="mt-3 grid gap-3 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s} className="flex items-start gap-3 bg-white px-4 py-3 shadow-[0_2px_10px_rgba(0,0,0,0.06)]" style={fadeUp(seen, reduced, 2.4 + i * 0.25)}>
                <span className="text-[22px] font-medium leading-none text-[#3847FF]">{i + 1}</span>
                <span className="text-[13px] leading-[1.4] text-[#1C1D20] md:text-[14px]">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </Stage>
    </div>
  );
}

/* ================================================================ Figure 6: the iceberg */
export function VisualIceberg() {
  const { ref, seen, reduced } = useInView<HTMLDivElement>(0.3);
  const { ref: wref, w } = useWidth<HTMLDivElement>();
  const phone = w > 0 && w < 640;
  const wave = Array.from({ length: 61 }, (_, i) => `${i * 10},${120 + Math.sin(i * 0.9) * 2.2}`).join(" ");
  return (
    <div ref={ref}>
      <Stage>
        <div ref={wref} className={phone ? "" : "grid grid-cols-[1.25fr_1fr] items-center gap-6"}>
          <div className="relative">
            <svg viewBox="0 0 600 400" className="h-auto w-full" role="img" aria-label="An iceberg: a small tip above the waterline and a large mass below it">
              <defs>
                <pattern id="a2i-hatch" width="9" height="9" patternUnits="userSpaceOnUse">
                  <line x1="0" y1="4.5" x2="9" y2="4.5" stroke={C.blue} strokeOpacity="0.16" strokeWidth="1" />
                </pattern>
              </defs>
              <g style={anim(seen, reduced, 0.2, { opacity: 0, transform: "translateY(16px)" }, 1)}>
                <polygon points="100,124 160,190 150,280 240,370 360,355 470,270 500,170 420,124" fill={C.blueWash} />
                <polygon points="100,124 160,190 150,280 240,370 360,355 470,270 500,170 420,124" fill="url(#a2i-hatch)" stroke={C.blue} strokeWidth="1.8" strokeLinejoin="round" />
              </g>
              <polygon
                points="170,120 220,70 262,24 300,58 340,44 395,120"
                fill="#fff"
                stroke={C.ink}
                strokeOpacity="0.72"
                strokeWidth="1.6"
                strokeLinejoin="round"
                style={anim(seen, reduced, 0.6, { opacity: 0, transform: "translateY(-10px)" })}
              />
              <polyline points={wave} fill="none" stroke={C.blue} strokeWidth="1.6" />
            </svg>
            {!phone && <>
            <div className="pointer-events-none absolute left-[2%] top-[2%] text-left" style={fadeUp(seen, reduced, 0.9)}>
              <p className="text-[24px] font-medium leading-none tracking-[-0.02em] text-[#1C1D20] md:text-[30px]">$33T</p>
              <p className="mt-1 max-w-[130px] text-[12px] leading-[1.3] text-[#3d3f45] md:text-[13px]">hard assets on the balance sheet</p>
            </div>
            <div className="pointer-events-none absolute left-[25%] right-[25%] top-[50%] text-center" style={fadeUp(seen, reduced, 1.2)}>
              <p className="text-[30px] font-medium leading-none tracking-[-0.02em] text-[#3847FF] md:text-[40px]">$44T</p>
              <p className="mx-auto mt-2 max-w-[200px] text-[12px] leading-[1.3] text-[#1C1D20] md:text-[13px]">people, know-how, management (off the balance sheet)</p>
            </div>
            </>}
          </div>
          {phone && (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Stat fig="$33T" style={fadeUp(seen, reduced, 0.9)}>hard assets on the balance sheet</Stat>
              <Stat fig="$44T" style={fadeUp(seen, reduced, 1.1)}>people, know-how, management (off the balance sheet)</Stat>
            </div>
          )}
          <div className={`flex flex-col gap-3 ${phone ? "mt-4" : ""}`}>
            <Label kicker="The gap" style={fadeUp(seen, reduced, 1.5)}>Equities trade at ~5.5–5.8x book: that gap is what ASI replaces</Label>
            <Label kicker="India’s exposure" style={fadeUp(seen, reduced, 1.7)}>IT services, BPO and GCCs · $280B revenue, 5.8M people (NASSCOM, FY25)</Label>
          </div>
        </div>
        <div className="mt-6 grid gap-2 border-t border-[#d7dadf] pt-4 text-[13px] leading-[1.45] md:grid-cols-2 md:gap-6 md:text-[14px]" style={fadeUp(seen, reduced, 1.9)}>
          <p><span className="font-medium text-[#3847FF]">AGI:</span> as good as people at most work</p>
          <p><span className="font-medium text-[#3847FF]">ASI:</span> better than people at all paid work, management included</p>
        </div>
      </Stage>
    </div>
  );
}

/* ================================================================ Figure 7: the closing card */
const ICONS: Record<string, string[]> = {
  tag: ["M6.5 7.5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0", "M3 6v5.172a2 2 0 0 0 .586 1.414l7.71 7.71a2.41 2.41 0 0 0 3.408 0l5.592 -5.592a2.41 2.41 0 0 0 0 -3.408l-7.71 -7.71a2 2 0 0 0 -1.414 -.586h-5.172a3 3 0 0 0 -3 3"],
  robot: ["M6 6a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2l0 -4", "M12 2v2", "M9 12v9", "M15 12v9", "M5 16l4 -2", "M15 14l4 2", "M9 18h6", "M10 8v.01", "M14 8v.01"],
  engine: ["M3 10v6", "M12 5v3", "M10 5h4", "M5 13h-2", "M6 10h2l2 -2h3.382a1 1 0 0 1 .894 .553l1.448 2.894a1 1 0 0 0 .894 .553h1.382v-2h2a1 1 0 0 1 1 1v6a1 1 0 0 1 -1 1h-2v-2h-3v2a1 1 0 0 1 -1 1h-3.465a1 1 0 0 1 -.832 -.445l-1.703 -2.555h-2v-6"],
  shield: ["M11.46 20.846a12 12 0 0 1 -7.96 -14.846a12 12 0 0 0 8.5 -3a12 12 0 0 0 8.5 3a12 12 0 0 1 -.09 7.06", "M15 19l2 2l4 -4"],
  gauge: ["M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0", "M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0", "M13.41 10.59l2.59 -2.59", "M7 12a5 5 0 0 1 5 -5"],
};
const LESSON_TILES: [keyof typeof ICONS, string][] = [
  ["tag", "Price outcomes, not hours"],
  ["robot", "Build behind the robot"],
  ["engine", "Ride the engine, don’t build it"],
  ["shield", "Survive first: no leverage on a hot theme"],
  ["gauge", "Track token spend per employee"],
];

export function VisualLessons() {
  const { ref, seen, reduced } = useInView<HTMLDivElement>(0.3);
  return (
    <div ref={ref}>
      <Stage>
        <ol className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {LESSON_TILES.map(([ic, t], i) => (
            <li key={t} className={`flex flex-col bg-white px-4 pb-5 pt-4 shadow-[0_2px_10px_rgba(0,0,0,0.06)] ${i === 4 ? "col-span-2 md:col-span-1" : ""}`} style={fadeUp(seen, reduced, 0.15 + i * 0.18)}>
              <div className="flex items-start justify-between">
                <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke={C.blue} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {ICONS[ic].map((d) => <path key={d} d={d} />)}
                </svg>
                <span className="text-[12px] tabular-nums text-[#3847FF]">0{i + 1}</span>
              </div>
              <p className="mt-5 text-[15px] font-medium leading-[1.3] text-[#1C1D20] md:text-[16px]">{t}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-center text-[20px] leading-[1.3] tracking-[-0.01em] text-[#1C1D20] md:text-[26px]" style={fadeUp(seen, reduced, 1.2)}>
          India’s labour edge now has a price on it: $1 an hour.
        </p>
        <p className="mt-2 text-center text-[12px] uppercase tracking-[0.14em] text-[#3847FF]" style={fadeUp(seen, reduced, 1.4)}>Next Friday · America to India #2</p>
      </Stage>
    </div>
  );
}

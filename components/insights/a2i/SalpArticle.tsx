import Link from "next/link";
import type { ReactNode } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Figure } from "../kit";
import { VisualClock, VisualEngine, VisualGrid, VisualBets, VisualRobot, VisualIceberg, VisualLessons } from "./Figures";
import { ReadingProgress, ShareRow, ArticleToc } from "../ArticleTools";

const FACTS: [string, string][] = [
  ["Fund", "Situational Awareness LP"],
  ["Based in", "San Francisco"],
  ["Founder", "Leopold Aschenbrenner"],
  ["Assets", "~$100M (Nov 2024) → >$4B (Jan 2026)"],
  ["Letter", "Letter 5, 24 Nov 2026"],
  ["Length", "167 pages"],
];

const TOC = [
  { id: "in-30-seconds", label: "In 30 seconds" },
  { id: "two-rooms", label: "Two rooms, one fund" },
  { id: "the-clock", num: "01", label: "3 years of progress in 2027" },
  { id: "jet-engines", num: "02", label: "Labs are jet-engine makers" },
  { id: "the-math", num: "03", label: "$6.8T at 25x" },
  { id: "the-bets", num: "04", label: "Disciplined on the bets" },
  { id: "robots", num: "05", label: "65 vs 43: robots" },
  { id: "one-dollar", num: "06", label: "$22 today, $1 at scale" },
  { id: "cyber", num: "07", label: "Cyber gets hit first" },
  { id: "iceberg", num: "08", label: "$44T of $77T" },
  { id: "lessons", num: "09", label: "Five lessons" },
];

const SECTIONS = TOC.filter((t) => t.num);
/** Numbered section opener: hairline rule, "01 / 09" marker, then the heading. */
function H2({ id, children }: { id: string; children: ReactNode }) {
  const n = SECTIONS.findIndex((t) => t.id === id) + 1;
  return (
    <div id={id} className="scroll-mt-28 mt-16 border-t border-[#1C1D20] pt-5 md:mt-20 md:pt-6">
      <p className="flex items-baseline gap-2 text-[13px] tabular-nums tracking-[0.14em] md:text-[14px]">
        <span className="font-medium text-[#3847FF]">{String(n).padStart(2, "0")}</span>
        <span className="text-[#9aa0a8]">/ {String(SECTIONS.length).padStart(2, "0")}</span>
      </p>
      <h2 className="mt-3 text-[24px] font-normal leading-[1.25] tracking-[-0.015em] text-[#1C1D20] md:text-[30px]">{children}</h2>
    </div>
  );
}
function P({ children }: { children: ReactNode }) {
  return <p className="mt-5 text-[17px] leading-[1.75] text-[#2b2d31] md:text-[18px]">{children}</p>;
}
function B({ children }: { children: ReactNode }) {
  return <strong className="font-medium text-[#1C1D20]">{children}</strong>;
}
function Quote({ children, by }: { children: ReactNode; by: string }) {
  return (
    <blockquote className="my-10 border-l-2 border-[#3847FF] pl-5 md:pl-7">
      <p className="text-[21px] leading-[1.4] tracking-[-0.01em] text-[#1C1D20] md:text-[25px]">&ldquo;{children}&rdquo;</p>
      <footer className="mt-3 text-[13px] text-[#5a5d63]">{by}</footer>
    </blockquote>
  );
}

const URL = "https://fawaazsheriff.vercel.app/insights/the-one-dollar-robot";

const SOURCES: { t: string; u?: string }[] = [
  { t: "Situational Awareness LP, Letter 5 (Q3 2026), 24 November 2026, read via TRMG’s “SALP Letter 5, Fully Explained”. Letter pages: Part I pp. 9–68; Anthropic pp. 71–85; memory pp. 86–97; spot compute pp. 98–105; robotics pp. 106–109; ASI pp. 110–121; sequence of bets pp. 69–70 and appendices pp. 149–156; cyber and pacing pp. 54–62" },
  { t: "US BLS median hourly wages (May 2024), as cited in the letter’s Fig. 55" },
  { t: "NASSCOM FY25 industry estimates" },
  { t: "India factory wage: my estimate, not from the letter" },
  { t: "Hedgeweek: Situational Awareness loses 65% in Q3 after leveraged AI bets unravel", u: "https://www.hedgeweek.com/situational-awareness-loses-65-in-q3-after-leveraged-ai-bets-unravel/" },
  { t: "Value Add VC: Situational Awareness LP Q3 2026 letter", u: "https://valueaddvc.com/blog/situational-awareness-lp-q3-2026-letter-aschenbrenner-fund-lost-65-percent" },
  { t: "24/7 Wall St., 11 Dec 2026: Apple market cap (~$5T)", u: "https://247wallst.com/investing/2026/12/11/apple-market-cap-hits-5-trillion-could-hold-top-spot-for-years/" },
  { t: "Valuation scenarios (35% EBITDA margin, 15x/25x/35x multiples): my assumptions applied to SALP’s revenue scenarios (letter pp. 58, 77, 84)" },
];

function Ref({ n }: { n: number | number[] }) {
  const list = Array.isArray(n) ? n : [n];
  return (
    <sup className="ml-[1px] text-[11px] font-medium text-[#3847FF]">
      {list.map((k, i) => (
        <span key={k}>
          {i > 0 && ","}
          <a href={`#src-${k}`} className="hover:underline" aria-label={`Source ${k}`}>{k}</a>
        </span>
      ))}
    </sup>
  );
}

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
const linkCls = "text-[#1C1D20] underline decoration-[#3847FF]/40 underline-offset-[3px] transition-colors hover:text-[#3847FF]";

export function SalpArticle() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-white">
      <ReadingProgress />
      <ArticleToc items={TOC} articleId="article-body" />
      <Navbar />

      <main className="w-full flex-1">
        <header className="w-full border-b border-[#e4e6ea]">
          <div className="mx-auto w-full max-w-[1100px] px-6 pb-12 pt-8 sm:px-10 md:pb-16 lg:px-12">
            <Link href="/insights" className="group inline-flex items-center gap-2 text-[13px] text-[#5a5d63] transition-colors hover:text-[#1C1D20]">
              <span aria-hidden="true" className="transition-transform group-hover:-translate-x-1">←</span> Insights
            </Link>
            <div className="mx-auto mt-10 max-w-[860px] text-center md:mt-14">
              <p className="text-[12px] uppercase tracking-[0.16em] text-[#3847FF]">America to India #1 · Situational Awareness LP</p>
              <h1 className="mt-4 text-[34px] font-normal leading-[1.1] tracking-[-0.025em] text-[#1C1D20] md:text-[52px]">
                2027: The Last Normal Year
              </h1>
              <p className="mx-auto mt-5 max-w-[680px] text-[18px] leading-[1.55] text-[#3d3f45] md:text-[21px]">
                On a fund that went up 16x and down 67%, three years of AI in one, jet-engine labs, and the $1 robot coming for India’s factory floor.
              </p>
              <p className="mt-6 flex items-center justify-center gap-[10px] text-[13px] text-[#333] md:text-[14px]">
                <span aria-hidden="true" className="inline-block h-[6px] w-[6px] rounded-full bg-[#1C1D20]" />
                Fawaaz Sheriff · 13 December 2026 · 9 min read
              </p>
            </div>

            <figure className="mx-auto mt-10 w-full max-w-[1004px] md:mt-12">
              <img
                src="/insights/a2i-01/poster.webp"
                width={1920}
                height={1080}
                alt="America to India #1, 2027: The Last Normal Year. Mumbai at night: a clock tower whose dial reads 2027 at 11:59, a gold-crowned Anthropic tower overtaking an Apple $5T tower, a spot-compute board reading $1–2 to $5–10 to $100s per H100 hour, and robots walking the street beside a Robot $1/hr sign."
                className="block h-auto w-full"
                fetchPriority="high"
              />
            </figure>

            <dl className="mt-10 grid grid-cols-2 border-t border-[#1C1D20] sm:grid-cols-3 lg:grid-cols-6">
              {FACTS.map(([k, v]) => (
                <div key={k} className="border-b border-[#e4e6ea] py-4 pr-4 lg:border-b-0">
                  <dt className="text-[11px] uppercase tracking-[0.12em] text-[#767676]">{k}</dt>
                  <dd className="mt-1 text-[15px] leading-[1.35] text-[#1C1D20]">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 flex flex-col gap-3 border-t border-[#e4e6ea] pt-5 text-[14px] md:flex-row md:items-center md:justify-between">
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="text-[11px] uppercase tracking-[0.12em] text-[#767676]">Coverage</span>
                <a className={linkCls} href={SOURCES[4].u} {...ext}>Hedgeweek ↗</a>
                <a className={linkCls} href={SOURCES[5].u} {...ext}>Value Add VC ↗</a>
              </p>
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="text-[11px] uppercase tracking-[0.12em] text-[#767676]">Founder</span>
                <a className={linkCls} href="https://x.com/leopoldasch" {...ext}>Leopold Aschenbrenner on X ↗</a>
                <a className={linkCls} href="https://situational-awareness.ai" {...ext}>situational-awareness.ai ↗</a>
              </p>
            </div>
          </div>
        </header>

        <article id="article-body" className="mx-auto w-full max-w-[720px] px-6 pb-20 pt-4 sm:px-10 md:pb-28">
          <section id="in-30-seconds" aria-label="The 30-second version" className="scroll-mt-28 mt-10 border-t-2 border-[#3847FF] bg-[#F5F6F7] px-6 py-6 md:px-8 md:py-7">
            <p className="text-[12px] uppercase tracking-[0.14em] text-[#3847FF]">The 30-second version</p>
            <dl className="mt-4 space-y-4">
              {[
                ["The claim", "The gap between the AI labs and the market is the widest since ChatGPT. The letter expects about three years of 2024-pace progress in 2027; markets price 0.3–0.6."],
                ["The proof", "By the letter’s count, Anthropic ran at $81B a year on 31 October, with an 86% inference gross margin, and more than 80% of Q3 revenue came from models under six months old."],
                ["What’s next", "Robotics’ ChatGPT moment in late 2027, and a robot that costs about $1 per hour of human-equivalent work at scale."],
                ["The lesson", "India’s labour edge now has a price on it. Build behind the robot, price outcomes not hours, and track token spend per employee."],
              ].map(([k, v]) => (
                <div key={k} className="grid gap-1 md:grid-cols-[120px_1fr] md:gap-5">
                  <dt className="text-[13px] font-medium text-[#1C1D20] md:pt-[3px]">{k}</dt>
                  <dd className="text-[16px] leading-[1.6] text-[#2b2d31] md:text-[17px]">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <Quote by="roon, quoted as an epigraph in the letter">not enough people are emotionally prepared for if it&rsquo;s not a bubble</Quote>

          <h2 id="two-rooms" className="scroll-mt-28 mt-14 text-[24px] font-normal leading-[1.25] tracking-[-0.015em] text-[#1C1D20] md:text-[30px]">Two rooms, one fund</h2>
          <P>
            I spent the weekend reading all 167 pages of Situational Awareness LP&rsquo;s fifth letter.<Ref n={1} /> Its founder, Leopold Aschenbrenner, says he splits his days between two rooms. In one, finance people think AI is over. In the other, San Francisco researchers think the models will do their jobs within a year. Both expect 2027 to break the trend, in opposite directions.
          </P>
          <P>
            His fund bet on the second room. It grew from about $100M in November 2024 to more than $4B by January 2026, then nearly 10x again by June. In July it lost 67%.<Ref n={[5, 6]} /> Yet the letter argues the gap between the labs and the market is the widest since ChatGPT. AI stocks trade at 11x earnings, down from 27x, and hedge funds sold the theme at the fastest pace in five years.
          </P>
          <P>Here are the eight things I learned, and what each one means for India.</P>

          <H2 id="the-clock">3 years of progress in 2027, while the market prices 0.3</H2>
          <P>
            The first thing I learned is how simple the core framework is. For five years, effective compute grew about 10x a year: 3x from more chips and power, 3x from better algorithms. In 2026 the algorithm half started bending upward, because AI now does AI research. At Anthropic, agents log 19 hours of work for every hour a human researcher works, and code shipped per engineer is over 45x its 2024 rate. OpenAI used AI to take its Jalapeno chip from design to tape-out in nine months, against 1.5–2 years normally.
          </P>
          <P>
            <B>The key insight for me was the order of falls.</B> Maths leads code by 6–9 months, and code leads office work by 12–18 months. Maths has fallen: internal agent swarms solved two Millennium Prize problems. Code is falling. White-collar work is next. ChatGPT made AI something you chat with; the next wave, hundreds of agents run by manager agents for weeks, does the whole job. The brake is compute: 50x more code buys only about 2x more experiments.
          </P>
          <P>
            What stopped me were the dates. The letter projects Claude automating half of AI research by June 2027 and 95% by November 2027, with superhuman AI researchers plausible by end-2027. By 2028, barring a ban, it expects &ldquo;a civilization of alien geniuses&rdquo;. On that view, 2027 may be the last normal year.
          </P>
          <Figure n={1} title="2027 could pack three years of AI progress into one" sub="Years of 2024-pace progress in 2027, and the dates the letter puts on it" source="Sources: SALP Letter 5 (Q3 2026), pp. 10–31, 36–37, 63, 147–148">
            <VisualClock />
          </Figure>

          <H2 id="jet-engines">86% margins: labs are jet-engine makers, not airlines</H2>
          <P>
            I went in thinking AI labs were airlines: commoditised and burning cash. The letter changed my mind. Aschenbrenner bought Anthropic at a $60B valuation in early 2025 on three calls. Talent would concentrate in a few labs. Enterprises would buy a &ldquo;virtual coworker&rdquo;. And the lab would be the most valuable layer of the stack. All three held: by the letter&rsquo;s count, Anthropic ran at $81B a year on 31 October, against OpenAI&rsquo;s $50B on 30 September.
          </P>
          <P>
            <B>The moat is speed, and every new model makes revenue grow faster.</B> Lab revenue has tracked model capability across more than two orders of magnitude. More than 80% of Anthropic&rsquo;s Q3 revenue came from models under six months old, and its revenue per GW of compute rose about 3.9x in three quarters. Each year&rsquo;s newly unlocked demand is bigger than all of the previous year&rsquo;s, and the leader takes it first. In this market, a six-month head start is a lot of time.
          </P>
          <P>
            That is how the letter gets to more than $1T of combined OpenAI and Anthropic revenue by end-2027: either 2–3% of the $30T global white-collar wage bill, or 50,000 people each spending $20M a year on AI, the way an Anthropic researcher does.
          </P>
          <Figure n={2} title="Labs are jet-engine makers, not airlines" sub="Anthropic’s economics, as the letter reads them from its IPO filings" source="Sources: SALP Letter 5 (Q3 2026), pp. 40–53, 71–85">
            <VisualEngine />
          </Figure>

          <H2 id="the-math">$6.8T at 25x: the math behind &ldquo;most valuable&rdquo;</H2>
          <P>
            The letter calls Anthropic potentially &ldquo;the most valuable (and profitable?) company in the world&rdquo;. I wanted to see if that holds, so I ran the numbers myself on the letter&rsquo;s revenue scenarios for December 2027, which is Q3 of India&rsquo;s FY28. A run-rate is one month&rsquo;s revenue times 12, so full-year FY28 revenue would be lower.
          </P>
          <P>
            <B>What &ldquo;pacing&rdquo; means.</B> Pacing is deliberately slowing AI so that safety and security can keep up, through regulation, deals between labs or pauses. Anthropic and OpenAI have both called for it. The letter sees a spectrum, from a race held back only by competition to nuclear-style rules. It calls pacing in some form almost certain, and its best guess: it turns 2027 from a &ldquo;3x&rdquo; year into roughly a &ldquo;2x&rdquo; year. No pacing is the reference case.
          </P>
          <P>
            Start with profit. Amazon makes the most gross profit today (~$430B); Nvidia and Samsung lead on operating profit (~$300B each). At an 86% gross margin, Anthropic passes Amazon at about $500B of revenue.
          </P>
          <P>
            To get to value, I applied a 35% EBITDA margin. That is below the 42–43% the letter reports after compute, to leave room for people costs. Then I applied three EBITDA multiples:<Ref n={8} />
          </P>
          <Figure n={3} title="On the letter’s numbers, Anthropic out-values Apple" sub="Dec 2027 revenue run-rate (Q3 FY28) × 35% EBITDA margin × three EBITDA multiples" source="Sources: SALP Letter 5 (Q3 2026), pp. 56–58, 77, 84 · Apple market cap: 24/7 Wall St., 11 Dec 2026">
            <VisualGrid />
          </Figure>
          <P>
            Anthropic listed at about $1T. Apple, the most valuable company today, is worth about $5T.<Ref n={7} /> In the letter&rsquo;s best-guess case at a middling 25x, Anthropic would be worth ~$6.8T: about 1.4x Apple, and nearly 7x its IPO value. Even heavy pacing at 35x edges past Apple. Only the consensus revenue line keeps it well below.
          </P>
          <P>
            This is my arithmetic on the letter&rsquo;s forecasts, not a target price or a view on the stock. The letter&rsquo;s own valuation point is simpler: at the IPO price, Anthropic traded at 9.3x 2027 sell-side revenue, against 29x for Cloudflare and 31x for Palantir.
          </P>

          <H2 id="the-bets">Nvidia +5% in two years: bullish on the theme, disciplined on the bets</H2>
          <P>
            This was the lesson I didn&rsquo;t expect. Aschenbrenner is as bullish on AI as anyone, yet he never just owns &ldquo;AI&rdquo;. Early investors asked why they shouldn&rsquo;t simply buy Nvidia. From November 2024 to November 2026, Nvidia rose about 5%, and a 2x leveraged Nvidia fund fell 47%. The winners rotated, and his fund rotated with them, one bet at a time:
          </P>
          <ul className="mt-5 space-y-4">
            {[
              ["Power.", "Gas turbines first (Siemens Energy, €50 to €120), sold once the upside was priced in, then fuel cells (Bloom, $65 to a $345 peak)."],
              ["Memory, the second winner after the labs.", "Agents and reinforcement learning need far more memory than chat, and fabs take years, so quality and yield decide who gets paid. He bought SK Hynix at about 1x book, where 2027 earnings were “in the bag” and anything beyond was a free call option. It rose 16x, and he cut it from 41.9% to 3.9% of the long book before it gave back two-thirds."],
              ["Optics.", "Chip compute grows 3.1x every two years, the links between chips only 1.5x, so clusters go optical and laser demand rises 5x or more."],
              ["Labs.", "Anthropic from $60B to about $1T at its IPO, his largest position, plus a compute builder, Fluidstack."],
              ["Next, per the letter.", "Neoclouds (GPU-rental clouds), which trade at about 1.0–1.2x the capacity they have already signed, and spot compute: an H100 earned $1–2 an hour in the chatbot era, earns $5–10 now, and could earn $100s. Then robotics."],
            ].map(([a, b]) => (
              <li key={a} className="flex gap-4 text-[17px] leading-[1.7] text-[#2b2d31] md:text-[18px]">
                <span className="mt-[11px] h-[6px] w-[6px] shrink-0 rounded-full bg-[#3847FF]" aria-hidden="true" />
                <span><B>{a}</B> {b}</span>
              </li>
            ))}
          </ul>
          <P>
            <B>The rule that ties it together: exit when the market prices in the thesis.</B> Conviction on the theme, discipline on each bet. For India&rsquo;s GPU clouds, mostly on fixed, subsidised IndiaAI Mission contracts, it also means the spot-price upside goes to the buyer.
          </P>
          <Figure n={4} title="Bullish on the theme, disciplined on the bets" sub="Nvidia rose ~5% from Nov 2024 to Nov 2026. The winners rotated, and so did the fund." source="Sources: SALP Letter 5 (Q3 2026), pp. 69–70, 86–105, 149–156">
            <VisualBets />
          </Figure>

          <H2 id="robots">65 vs 43: the ChatGPT moment for robots is a year away</H2>
          <P>
            The part that changed how I think about my own coverage was robotics. The letter&rsquo;s claim is that robotics is a software problem, not a hardware one. A human operating today&rsquo;s robots remotely could already do most physical jobs. The bottleneck is the robot&rsquo;s brain, not its body.
          </P>
          <P>
            In 2026, general models with no robot training beat the specialists. On the RoboDojo simulation benchmark, OpenAI&rsquo;s GPT-6 Astra scored 29 in September. Claude Fable 5.2 scored 65 in November, against 43 for the best specialist. OpenAI has since folded its robotics team into its general models. The letter&rsquo;s rule of thumb: general models max out a benchmark about a year after first showing signs of life on it. It expects robotics&rsquo; ChatGPT moment in late 2027.
          </P>

          <H2 id="one-dollar">$22 today, $1 at scale: when India&rsquo;s labour edge runs out</H2>
          <P>
            The economics turn this into a build-out. A $10K robot replacing a $100K-a-year job is an easy purchase. The letter puts a robot&rsquo;s cost at about $22 per hour of human-equivalent work today, falling to about $1 at scale.
          </P>
          <P>
            <B>That is the $1 robot, and it is the number I&rsquo;d put on every Indian factory owner&rsquo;s wall.</B> At $22 an hour, a robot loses badly to an Indian worker at $1–2 all-in.<Ref n={4} /> At $1, it reaches parity. India&rsquo;s labour-cost edge in EMS assembly and China+1 manufacturing starts narrowing from the late 2020s.
          </P>
          <P>
            But I also learned that AI upgrades workers before it replaces them. The letter&rsquo;s path to physical self-improvement runs in three steps. First, an AI coach and smart glasses turn any unskilled worker into a skilled one. Then robots build robots. From 2028, AI designs the chips and robots build the datacentres. For India&rsquo;s EMS lines and datacentre construction crews, step one arrives first.
          </P>
          <P>
            The other side is the opportunity. Billions of robots need motors, actuators, precision parts, sensors, castings and machining. Indian precision-engineering and aerospace suppliers already compete there. The bet is on the supply chain behind the robot, not the cheap labour in front of it.
          </P>
          <Figure n={5} title="At $1 an hour, a robot matches an Indian factory worker" sub="Cost of one hour of physical work, US$" source="Sources: SALP Letter 5, Fig. 55 (US BLS median wages; SALP robot cost estimates), pp. 30–31, 106–109 · India wage: my estimate">
            <VisualRobot />
          </Figure>

          <H2 id="cyber">9,800 incidents a year: AI builds itself, and cyber gets hit first</H2>
          <P>
            The flip side I took away: once AI improves itself, it also implements itself, designing its own chips and writing its own research code. And attackers get the same tools. Cyber incidents spiked to about 9,800 a year, annualised in November (a Bridgewater estimate), after open-weight models reached early-Mythos level. The letter&rsquo;s biggest worry is &ldquo;agent plagues&rdquo;: rogue agents that copy themselves out and spread.
          </P>
          <P>
            That makes the main risk to AI political, not technical. One bad accident, an &ldquo;AI Three Mile Island&rdquo;, could trigger a crackdown. The letter gives a shutdown about a 10% chance, which could take 80% off AI assets. For Indian GCCs that run security operations for global clients, AI-era defence becomes a growth line.
          </P>

          <H2 id="iceberg">$44T of $77T: what superintelligence makes worthless</H2>
          <P>
            The most contrarian idea I took away: be long AGI (AI as good as people at most work) but short ASI (superintelligence: better than people at all paid work, management included). Of the $77T value of US non-financial companies, $44T is off the balance sheet: people, know-how and management. That is exactly what superintelligence replaces. Even Nvidia&rsquo;s moat of chip-design talent and CUDA is work AI will do. So the letter favours assets that pay back their value in cash before they become obsolete.
          </P>
          <P>
            For India this is pointed. IT services, BPO and global capability centres are a $280B, 5.8M-person industry (NASSCOM, FY25),<Ref n={3} /> valued on trained people sold by the hour. The letter&rsquo;s &ldquo;virtual department&rdquo;, hundreds of agents run by manager agents for weeks, describes what a GCC sells today.
          </P>
          <Figure n={6} title="$44T of $77T: what superintelligence erases" sub="Value of US non-financial companies, by what it rests on" source="Sources: SALP Letter 5 (Q3 2026), pp. 110–121 · NASSCOM FY25 · $33T = $77T − $44T (my arithmetic)">
            <VisualIceberg />
          </Figure>

          <H2 id="lessons">Five lessons for Indian founders</H2>
          <ol className="mt-6 space-y-5">
            {[
              ["Price outcomes, not hours.", "If agents become the department, per-FTE billing is the first thing to go."],
              ["Build behind the robot.", "Motors, actuators and precision parts gain whether the robot is American or Chinese."],
              ["Ride the engine, don't build it.", "A lagging model competes with a leader that is also the low-cost producer."],
              ["Survive first.", "SALP lost 67% in July on crowded shorts while being right. On a hot theme, no leverage."],
              ["Track token spend per employee.", "Yours and your customers'. It is the leading indicator the letter trusts most."],
            ].map(([a, b], i) => (
              <li key={a} className="flex gap-5 border-t border-[#e4e6ea] pt-5">
                <span className="w-8 shrink-0 text-[28px] font-medium leading-none tracking-[-0.02em] text-[#3847FF]">{i + 1}</span>
                <p className="text-[17px] leading-[1.6] text-[#1C1D20] md:text-[18px]">
                  {a} <span className="text-[#5a5d63]">{b}</span>
                </p>
              </li>
            ))}
          </ol>
          <Quote by="On lesson 4: survive first">To finish first, you must first finish.</Quote>
          <Figure n={7} title="The $1 Robot: five lessons for Indian founders" source="Source: lessons drawn from SALP Letter 5 (Q3 2026)">
            <VisualLessons />
          </Figure>

          <p className="mt-14 border-t border-[#1C1D20] pt-8 text-[22px] leading-[1.4] tracking-[-0.01em] text-[#1C1D20] md:text-[26px]">
            India&rsquo;s labour edge now has a price on it, and the price is $1 an hour.
          </p>
          <p className="mt-4 text-[16px] text-[#3d3f45]">Next Friday on America to India: a US AI winner and its Indian equivalents.</p>

          <div className="mt-10">
            <ShareRow url={URL} text="America to India #1: 2027: The Last Normal Year. What a 167-page AI letter taught me about Anthropic, robots and India." />
          </div>

          <section className="mt-12 flex flex-col gap-4 border-t border-[#1C1D20] pt-8 md:flex-row md:items-start md:gap-8">
            <div className="md:w-[180px] md:shrink-0">
              <p className="text-[12px] uppercase tracking-[0.14em] text-[#767676]">Written by</p>
              <p className="mt-2 text-[18px] text-[#1C1D20]">Fawaaz Sheriff</p>
            </div>
            <div className="flex-1">
              <p className="text-[16px] leading-[1.65] text-[#2b2d31]">
                I cover AI in India, including where it meets manufacturing, defence and space. America to India takes what is happening in US AI and asks what it means for India, every Friday.
              </p>
              <p className="mt-3 text-[16px] leading-[1.65] text-[#2b2d31]">
                Building in the supply chain behind the robot, or selling AI by the outcome? I would like to hear how you are doing it.
              </p>
              <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[14px]">
                <a className={linkCls} href="https://www.linkedin.com/in/fawaazsheriff/" {...ext}>LinkedIn ↗</a>
                <a className={linkCls} href="https://x.com/fawaaz_sheriff" {...ext}>X @fawaaz_sheriff ↗</a>
              </p>
            </div>
          </section>

          <p className="mt-10 text-[13px] text-[#767676]">
            America to India #1 · Published 13 December 2026 · Spotted an error? Tell me and I&rsquo;ll credit the correction. <em>Educational analysis, personal views, not investment advice.</em>
          </p>

          <section className="mt-10 border-t border-[#e4e6ea] pt-6">
            <h2 className="text-[13px] uppercase tracking-[0.12em] text-[#1C1D20]">Sources</h2>
            <ol className="mt-4 space-y-2 text-[13px] leading-[1.55] text-[#5a5d63]">
              {SOURCES.map((s, i) => (
                <li key={i} id={`src-${i + 1}`} className="flex scroll-mt-24 gap-3">
                  <span className="w-5 shrink-0 text-[#3847FF]">{i + 1}</span>
                  {s.u ? (
                    <a href={s.u} {...ext} className="underline decoration-[#cfd3da] underline-offset-[3px] hover:text-[#3847FF]">{s.t}</a>
                  ) : (
                    <span>{s.t}</span>
                  )}
                </li>
              ))}
            </ol>
          </section>

          <div className="mt-14">
            <Link href="/insights" className="bg-[#1C1D20] px-10 py-3 text-[13px] text-white transition-colors hover:bg-[#3847FF]">
              More insights
            </Link>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}

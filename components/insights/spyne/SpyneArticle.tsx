import Link from "next/link";
import type { ReactNode } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Figure } from "../kit";
import { VisualProduct } from "./VisualProduct";
import { VisualTimeline } from "./VisualTimeline";
import { VisualStack } from "./VisualStack";
import { ReadingProgress, ShareRow } from "../ArticleTools";

const FACTS: [string, string][] = [
  ["Company", "Spyne"],
  ["Based in", "Gurugram and Dallas"],
  ["Raised", "$25M+"],
  ["Investors", "Vertex, Accel, Storm, Alteria"],
  ["Scale", "3,000+ dealerships"],
  ["CEO", "Sanjay Varnwal"],
];

function H2({ children }: { children: ReactNode }) {
  return <h2 className="mt-14 text-[24px] font-normal leading-[1.25] tracking-[-0.015em] text-[#1C1D20] md:mt-16 md:text-[30px]">{children}</h2>;
}
function P({ children }: { children: ReactNode }) {
  return <p className="mt-5 text-[17px] leading-[1.75] text-[#2b2d31] md:text-[18px]">{children}</p>;
}
function Quote({ children, by }: { children: ReactNode; by: string }) {
  return (
    <blockquote className="my-10 border-l-2 border-[#3847FF] pl-5 md:pl-7">
      <p className="text-[21px] leading-[1.4] tracking-[-0.01em] text-[#1C1D20] md:text-[25px]">&ldquo;{children}&rdquo;</p>
      <footer className="mt-3 text-[13px] text-[#5a5d63]">{by}</footer>
    </blockquote>
  );
}

const URL = "https://fawaazsheriff.vercel.app/insights/spyne-integration-toll";

// Numbered sources. Superscripts in the text point here.
const SOURCES: { t: string; u?: string }[] = [
  { t: "Car Dealership Guy, dealership phone connections, first half of 2026 (Car Wars data)", u: "https://news.dealershipguy.com/p/dealership-phone-connections-improve-but-millions-of-high-intent-calls-still-go-uncaptured" },
  { t: "GetLatka, 19 Jul 2023: the failed first product, pricing, team and monthly revenue", u: "https://getlatka.com/blog/how-he-grew-ai-tool-25k-to-250k-mrr-last-12-months-on-track-for-800k-mrr-this-year" },
  { t: "StartupTalky, 22 Jun 2025: Sanjay Varnwal on the pivot, integrations, outbound and 1,200 rooftops", u: "https://startuptalky.com/sanjay-varnwal-spyne-shares-insights" },
  { t: "Vertex Ventures, Feb 2025: the $16M Series A", u: "https://www.vertexventures.sg/news/spyne-closes-16m-series-a-funding-round-led-by-vertex-ventures-to-accelerate-expansion-in-the-u-s-and-innovation-in-automotive-retail/" },
  { t: "YourStory, Feb 2025: Spyne raises $16M led by Vertex Ventures", u: "https://yourstory.com/2025/02/automobile-deeptech-startup-spyne-raises-16m-series-a-funding-round-vertex-ventures" },
  { t: "PR Newswire, Apr 2025: Dave Purgason to lead US expansion", u: "https://www.prnewswire.com/news-releases/spyne-taps-industry-expert-dave-purgason-to-lead-us-expansion-amid-major-growth-acceleration-302441589.html" },
  { t: "PR Newswire, Apr 2026: Spyne integrates with Tekion", u: "https://www.prnewswire.com/news-releases/spyne-integrates-with-tekion-to-enhance-connectivity-across-the-automotive-ecosystem-302754171.html" },
  { t: "PR Newswire, Jun 2026: Spyne integrates with VinSolutions by Cox Automotive", u: "https://www.prnewswire.com/news-releases/spyne-announces-integration-with-vinsolutions-by-cox-automotive-benefiting-dealer-customers-302801424.html" },
  { t: "Auto Remarketing, Sep 2026: Spyne joins the CDK Fortellis Marketplace", u: "https://www.autoremarketing.com/?p=131014" },
  { t: "CBT News coverage of Spyne, including the Dealertrack integration (Oct 2026)", u: "https://www.cbtnews.com/tag/spyne/" },
  { t: "GlobeNewswire, Aug 2026: CallSource launches Zylo", u: "https://www.globenewswire.com/news-release/2026/08/04/3338451/0/en/CallSource-Automotive-Launches-Zylo-The-AI-Service-Concierge-That-Ensures-Dealerships-Never-Miss-a-Service-Call.html" },
  { t: "PR Newswire via Yahoo Finance, Oct 2026: Vini AI reaches 115 US dealers", u: "https://finance.yahoo.com/technology/ai/articles/vini-ai-reaches-115-us-140000227.html" },
  { t: "YourStory (2019 to 2023) and Inc42 (2020, 2022) on the founders, day 0, the photographer network and early rounds" },
  { t: "Spyne's Royal Family Motors case study, Photoroom (Sep 2026) and dealer forums on old-way costs" },
  { t: "Tracxn, from Eventila Technologies' filings, on the Indian entity's revenue" },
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

export function SpyneArticle() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-white">
      <ReadingProgress />
      <Navbar />

      <main className="w-full flex-1">
        {/* Header */}
        <header className="w-full border-b border-[#e4e6ea]">
          <div className="mx-auto w-full max-w-[1100px] px-6 pb-12 pt-8 sm:px-10 md:pb-16 lg:px-12">
            <Link href="/insights" className="group inline-flex items-center gap-2 text-[13px] text-[#5a5d63] transition-colors hover:text-[#1C1D20]">
              <span aria-hidden="true" className="transition-transform group-hover:-translate-x-1">←</span> Insights
            </Link>
            <div className="mx-auto mt-10 max-w-[860px] text-center md:mt-14">
              <p className="text-[12px] uppercase tracking-[0.16em] text-[#3847FF]">GTM Uncovered · #1</p>
              <h1 className="mt-4 text-[36px] font-normal leading-[1.08] tracking-[-0.025em] text-[#1C1D20] md:text-[56px]">
                Spyne and the Integration Toll
              </h1>
              <p className="mx-auto mt-5 max-w-[680px] text-[18px] leading-[1.55] text-[#3d3f45] md:text-[21px]">
                A husband-and-wife team from Gurugram went from photographing hotel rooms to selling AI to 1,200+ American car dealers. The hard part wasn&rsquo;t the AI.
              </p>
              <p className="mt-6 flex items-center justify-center gap-[10px] text-[13px] text-[#333] md:text-[14px]">
                <span aria-hidden="true" className="inline-block h-[6px] w-[6px] rounded-full bg-[#1C1D20]" />
                Fawaaz Sheriff · 7 December 2026 · 7 min read
              </p>
            </div>

            {/* Cover */}
            <figure className="mx-auto mt-10 w-full max-w-[1004px] md:mt-12">
              <img
                src="/insights/spyne/poster.webp"
                width={1920}
                height={1080}
                alt="GTM Uncovered #1, Spyne: the integration toll. A blueprint of Spyne's products dissolves into an Indian toll plaza with two booths, Toll #1 2024 and Toll #2 2026, and on to a lit American car dealership in 2036."
                className="block h-auto w-full"
                fetchPriority="high"
              />
            </figure>

            {/* Fact deck */}
            <dl className="mt-10 grid grid-cols-2 border-t border-[#1C1D20] sm:grid-cols-3 lg:grid-cols-6">
              {FACTS.map(([k, v]) => (
                <div key={k} className="border-b border-[#e4e6ea] py-4 pr-4 lg:border-b-0">
                  <dt className="text-[11px] uppercase tracking-[0.12em] text-[#767676]">{k}</dt>
                  <dd className="mt-1 text-[15px] leading-[1.35] text-[#1C1D20]">{v}</dd>
                </div>
              ))}
            </dl>

            {/* Company and founder links */}
            <div className="mt-6 flex flex-col gap-3 border-t border-[#e4e6ea] pt-5 text-[14px] md:flex-row md:items-center md:justify-between">
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="text-[11px] uppercase tracking-[0.12em] text-[#767676]">Spyne</span>
                <a className={linkCls} href="https://www.spyne.ai" {...ext}>spyne.ai ↗</a>
                <a className={linkCls} href="https://www.linkedin.com/company/spyne-ai/" {...ext}>LinkedIn ↗</a>
                <a className={linkCls} href="https://x.com/spyne_ai" {...ext}>X ↗</a>
              </p>
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="text-[11px] uppercase tracking-[0.12em] text-[#767676]">Founders</span>
                <a className={linkCls} href="https://www.linkedin.com/in/sanjaykv" {...ext}>Sanjay Varnwal, CEO ↗</a>
                <a className={linkCls} href="https://www.linkedin.com/in/deepti-prasad-ba1741a" {...ext}>Deepti Prasad, co-founder ↗</a>
              </p>
            </div>
          </div>
        </header>

        {/* Body */}
        <article className="mx-auto w-full max-w-[720px] px-6 pb-20 pt-4 sm:px-10 md:pb-28">
          <section aria-label="The 30-second version" className="mt-10 border-t-2 border-[#3847FF] bg-[#F5F6F7] px-6 py-6 md:px-8 md:py-7">
            <p className="text-[12px] uppercase tracking-[0.14em] text-[#3847FF]">The 30-second version</p>
            <dl className="mt-4 space-y-4">
              {[
                ["The claim", "Spyne didn't win American car dealers with better AI. It won by plugging into the software dealers already run. I call that the integration toll."],
                ["The proof", "Six to nine months of integration with vAuto and HomeNet, then 0 to 1,200+ US rooftops in 15 months."],
                ["What's next", "Its AI agent, Vini, has to pay the toll again, inside the CRM and DMS. It is live at 115 US dealers."],
                ["The lesson", "In US vertical software, the integration is the channel. Budget engineers for it before salespeople."],
              ].map(([k, v]) => (
                <div key={k} className="grid gap-1 md:grid-cols-[120px_1fr] md:gap-5">
                  <dt className="text-[13px] font-medium text-[#1C1D20] md:pt-[3px]">{k}</dt>
                  <dd className="text-[16px] leading-[1.6] text-[#2b2d31] md:text-[17px]">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <Quote by="Sanjay Varnwal, on the idea Spyne killed before it found cars">Our concept worked, but it wasn&rsquo;t scalable past $5 million.</Quote>

          <H2>1–2 weeks and $80 a car: the problem on every lot</H2>
          <P>
            A used car lands at Royal Family Motors, a two-store dealer in Ohio. Before Spyne, getting it photographed and online took one to two weeks and about $80.<Ref n={14} /> All that time the car cost roughly $40–85 a day to hold. And when a shopper finally called, there was a good chance nobody picked up: US dealers connected only 56% of sales calls in the first half of 2026.<Ref n={1} />
          </P>
          <P>
            Spyne fixes both ends of that problem, and says it now serves 3,000+ dealerships. But the product is not why it won America. It won because, before it scaled sales, it plugged itself into the software where dealers&rsquo; data already sits. I call that <strong className="font-medium text-[#1C1D20]">the integration toll</strong>: in American vertical software, you pay it before you earn the right to sell.
          </P>

          <H2>One car, two products</H2>
          <Figure n={1} title="One car, two products" sub="How Spyne turns a used car into a booked test drive" source="Sources: Spyne, Royal Family Motors case study, Car Wars via CDG News (industry call data)">
            <VisualProduct />
          </Figure>
          <P>
            <strong className="font-medium text-[#1C1D20]">Studio AI</strong> lists the car: a phone shoot becomes studio photos, a 360° spin and a narrated video the same day, with no photographer and no booth. <strong className="font-medium text-[#1C1D20]">Vini AI</strong> answers the buyer: it picks up the 9 pm call, books the test drive and logs it in the CRM. The first got Spyne in the door. The second is what it is betting the company on.
          </P>

          <H2>Day 0: $200K on the wrong idea</H2>
          <Figure n={2} title="From photographers to dealer AI: Spyne, 2018–2026" sub="Five turns, and what each one cost" source="Sources: YourStory, Inc42, GetLatka, StartupTalky, Vertex Ventures, PR Newswire">
            <VisualTimeline />
          </Figure>
          <P>
            Sanjay Varnwal (IIT Kharagpur; Yatra, Amazon Go, OYO) and his wife, Deepti Prasad (Delhi School of Economics; founder of the events marketplace Eventila), started Spyne in 2018 with about ₹1 lakh. Eventila had shown them the pain: Indian online sellers paid ₹250–300 a product for a photoshoot and waited weeks.
          </P>
          <P>
            Their first product, built for photographers, burned 18 months and $200,000.<Ref n={2} /> They then ran the photography themselves, with 3,000 freelancers shooting for Amazon, OYO and Yatra, several of them Sanjay&rsquo;s former employers.<Ref n={13} /> In 2020 a do-it-yourself phone app replaced the photographer with AI. Ola Cars became the first car client in 2021, Accel led a $7M round in 2022, and in 2023 Spyne went auto-only and US-first.
          </P>
          <Quote by="Sanjay Varnwal">We let go of over 70% of our revenue, which raised investor concerns.</Quote>
          <P>
            The public record doesn&rsquo;t fully reconcile here: in 2023 he said about 80% of the business was already automotive. Either way, focus is usually called a strategy. Here it was a bill, paid in revenue, before America had proved anything.
          </P>

          <H2>$3–8 a car vs $80 and two weeks: beating the old way</H2>
          <div className="mt-7 overflow-x-auto">
            <table className="w-full min-w-[480px] border-collapse text-left text-[15px]">
              <thead>
                <tr className="border-b border-[#1C1D20] text-[11px] uppercase tracking-[0.12em] text-[#767676]">
                  <th className="py-3 pr-4 font-normal">The old way</th>
                  <th className="py-3 pr-4 font-normal">Cost</th>
                  <th className="py-3 font-normal">Catch</th>
                </tr>
              </thead>
              <tbody className="text-[#1C1D20]">
                {[
                  ["Lot photographer", "~$80 all-in, 1–2 weeks", "Someone else's schedule"],
                  ["Photo booth", "$30K–150K to build", "Big dealers only"],
                  ["360° spin software (SpinCar, now Impel)", "Subscription", "The lot still shows behind the car"],
                ].map((r) => (
                  <tr key={r[0]} className="border-b border-[#e4e6ea] align-top">
                    <td className="py-3 pr-4">{r[0]}</td>
                    <td className="py-3 pr-4 text-[#3d3f45]">{r[1]}</td>
                    <td className="py-3 text-[#3d3f45]">{r[2]}</td>
                  </tr>
                ))}
                <tr className="border-b border-[#1C1D20] align-top">
                  <td className="py-3 pr-4 text-[#3847FF]">Spyne (2023)</td>
                  <td className="py-3 pr-4 text-[#3847FF]">$3–8 a car, hours</td>
                  <td className="py-3 text-[#3847FF]">Just a phone</td>
                </tr>
              </tbody>
            </table>
          </div>
          <P>
            Spyne needed a phone, cost $3–8 a car in 2023 and delivered in hours, and a dealer could see the result on its own listing the same day. It sold remotely from India through 80+ free AI tools (700,000+ visitors), outbound email with ~40% open rates and video demos. By July 2023 it had 65 engineers, 12 salespeople, and monthly revenue up from $25,000 to $250,000 in a year.<Ref n={2} />
          </P>
          <P>That got a foothold. It didn&rsquo;t get scale.</P>

          <H2>6–9 months of plumbing, then 1,200 rooftops in 15 months</H2>
          <Figure n={3} title="The integration toll" sub="Integrate where the customer's data already sits" source="Sources: StartupTalky, PR Newswire, CBT News, Cox Automotive releases">
            <VisualStack />
          </Figure>
          <P>
            A dealer&rsquo;s data lives in a stack: cars in vAuto, listings in HomeNet, leads in the VinSolutions CRM, deals in a dealer management system (DMS). Cox Automotive owns most of it. A photo tool that can&rsquo;t read the inventory and write back the listing is one more login, and busy managers stop using it.
          </P>
          <P>
            So Spyne spent six to nine months integrating with vAuto and HomeNet. Onboarding fell from weeks to one or two days. Then, by Sanjay&rsquo;s account, Spyne went from zero to 1,200+ US rooftops in 15 months.<Ref n={3} />
          </P>
          <P>
            The key insight is the order. The free tools, outbound and demos had been running since 2022. What changed was the plumbing underneath. Spyne integrated where the customer&rsquo;s data already sits, so adopting it meant importing data, not starting a project. Remember the toll; it will come up again in this series.
          </P>
          <P>
            The $16M Series A in February 2025, led by Vertex with Accel, Storm and Alteria, came after revenue grew about 5× in 15 months.<Ref n={[4, 5]} /> Accel&rsquo;s Pratik Agarwal called it &ldquo;a masterclass in execution.&rdquo; Spyne opened a Dallas office under Dave Purgason, ex-Cox Autotrader and TrueCar, to chase large groups and OEMs.<Ref n={6} /> CallSource now sells a product built on Vini.<Ref n={11} /> By June 2025 the US was about 85% of revenue.
          </P>

          <H2>115 dealers: why Vini has to pay the toll twice</H2>
          <P>
            Photos save the used-car manager money. Vini makes the GM money, a bigger budget and a harder sale. And it needs a second toll: an agent that can&rsquo;t see the service calendar or write to the CRM is voicemail with a nicer voice. That is why Spyne&rsquo;s 2026 integrations are all CRM and DMS: Tekion, VinSolutions, CDK and Dealertrack.<Ref n={[7, 8, 9, 10]} />
          </P>
          <P>
            Vini has handled 900,000+ conversations and answered 99% of inbound calls from July to November 2026, per Spyne. But it is live at 115 US dealers, about 1 in 10 of the US base Spyne disclosed in 2025.<Ref n={12} />
          </P>
          <P>
            The landlord is also a rival. Cox owns the systems Spyne paid to enter, and now owns AI imaging (Fyusion) and AI agents (Fullpath). Veeva built on Salesforce and later had to engineer its way off. Spyne&rsquo;s hedge is to integrate with every DMS, not only Cox&rsquo;s, and to sell a bundle no one else has: the photo on the listing and the voice on the phone.
          </P>

          <aside className="mt-12 border border-[#d7dadf] bg-[#F5F6F7] px-6 py-6 md:px-8">
            <p className="text-[12px] uppercase tracking-[0.14em] text-[#3847FF]">Where I could be wrong</p>
            <ul className="mt-4 space-y-3 text-[16px] leading-[1.6] text-[#2b2d31]">
              <li>The 115 may just be an early, deliberate rollout.</li>
              <li>
                Revenue: the Indian entity booked ~₹26.8 Cr (≈$3M) in FY25, up ~3×, with a ₹20 Cr loss (filings via Tracxn).<Ref n={15} /> That looks small for 3,000+ dealers; US billing may sit elsewhere (inferred).
              </li>
              <li>The order of events is pieced together from public dates.</li>
            </ul>
          </aside>

          <H2>Five lessons for Indian founders</H2>
          <ol className="mt-6 space-y-5">
            {[
              ["Kill the idea, keep the pain.", ""],
              ["Go narrow before you go wide.", "One customer, one country."],
              ["Land with something the customer can see in a day.", ""],
              ["Integrate where your customer's data already sits, before you hire sales.", "In America, the integration is the channel."],
              ["Price on the outcome.", "Spyne's pricing “scales with dealer success.”"],
            ].map(([a, b], i) => (
              <li key={a} className="flex gap-5 border-t border-[#e4e6ea] pt-5">
                <span className="w-8 shrink-0 text-[28px] font-medium leading-none tracking-[-0.02em] text-[#3847FF]">{i + 1}</span>
                <p className="text-[17px] leading-[1.6] text-[#1C1D20] md:text-[18px]">
                  {a} {b && <span className="text-[#5a5d63]">{b}</span>}
                </p>
              </li>
            ))}
          </ol>

          <p className="mt-14 border-t border-[#1C1D20] pt-8 text-[22px] leading-[1.4] tracking-[-0.01em] text-[#1C1D20] md:text-[26px]">
            Spyne paid the toll once to sell photos. It is paying it again to sell agents. The companies that win America will be the ones that budget for both.
          </p>

          {/* Open questions: an invitation to the company */}
          <section className="mt-14 border border-[#1C1D20] px-6 py-7 md:px-9 md:py-9">
            <p className="text-[12px] uppercase tracking-[0.14em] text-[#3847FF]">Questions for the Spyne team</p>
            <p className="mt-4 text-[17px] leading-[1.65] text-[#1C1D20]">
              I built this from public sources. These are the five things I could not confirm, and the parts of the story I would most like to get right.
            </p>
            <ol className="mt-5 space-y-3 text-[16px] leading-[1.6] text-[#2b2d31]">
              {[
                "Which period does \u201cwe let go of over 70% of our revenue\u201d refer to, given that about 80% of the business was automotive in 2023?",
                "How many US rooftops does Spyne serve today, against the 1,200+ shared in early 2025?",
                "How many live integrations are there now: closer to 50 or to 70?",
                "Does US billing sit outside the Indian entity?",
                "Who were the first US dealers, and how did you win them?",
              ].map((q, i) => (
                <li key={i} className="flex gap-4">
                  <span className="w-5 shrink-0 font-medium text-[#3847FF]">{i + 1}</span>
                  <span>{q}</span>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-[16px] leading-[1.6] text-[#2b2d31]">
              Sanjay, Deepti, or anyone at Spyne: if I have something wrong, tell me and I will update this piece with your answer, credited to you.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="https://www.linkedin.com/in/fawaazsheriff/" {...ext} className="bg-[#1C1D20] px-6 py-3 text-[13px] text-white transition-colors hover:bg-[#3847FF]">
                Message me on LinkedIn
              </a>
              <a href="https://x.com/fawaaz_sheriff" {...ext} className="border border-[#1C1D20] px-6 py-3 text-[13px] text-[#1C1D20] transition-colors hover:bg-[#1C1D20] hover:text-white">
                Reply on X
              </a>
            </div>
          </section>

          <div className="mt-10">
            <ShareRow url={URL} text="Spyne didn't win US car dealers with better AI. It paid the integration toll first. GTM Uncovered #1:" />
          </div>

          {/* About the author */}
          <section className="mt-12 flex flex-col gap-4 border-t border-[#1C1D20] pt-8 md:flex-row md:items-start md:gap-8">
            <div className="md:w-[180px] md:shrink-0">
              <p className="text-[12px] uppercase tracking-[0.14em] text-[#767676]">Written by</p>
              <p className="mt-2 text-[18px] text-[#1C1D20]">Fawaaz Sheriff</p>
            </div>
            <div className="flex-1">
              <p className="text-[16px] leading-[1.65] text-[#2b2d31]">
                I cover AI in India, including where it meets manufacturing, defence and space. GTM Uncovered breaks down how Indian AI companies win customers abroad, one company at a time.
              </p>
              <p className="mt-3 text-[16px] leading-[1.65] text-[#2b2d31]">
                Building an Indian AI company that sells globally? I would like to hear how you are doing it.
              </p>
              <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[14px]">
                <a className={linkCls} href="https://www.linkedin.com/in/fawaazsheriff/" {...ext}>LinkedIn ↗</a>
                <a className={linkCls} href="https://x.com/fawaaz_sheriff" {...ext}>X @fawaaz_sheriff ↗</a>
              </p>
            </div>
          </section>

          <p className="mt-10 text-[13px] text-[#767676]">
            GTM Uncovered #1 · Published 7 December 2026 · Corrections from the company will be added here, credited. <em>Educational analysis, personal views, not investment advice.</em>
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

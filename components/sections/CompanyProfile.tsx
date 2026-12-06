import { sentenceCase } from "@/lib/format";

/**
 * One company's profile, laid out like a Sequoia company page:
 * wordmark, a large description on the left, three short fact columns on the right,
 * then the website pill and the sector tag. Used in the expanded table row and on /company/[slug].
 */
export type CompanyRow = {
  _id: string;
  slug: string;
  tag: string;
  title: string;
  subtitle: string;
  excerpt: string;
  imageUrl: string;
  body: string[];
  websiteUrl?: string;
  partneringSince?: string;
};

const domain = (url: string) => url.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");

export function CompanyProfile({ c, inRow = false }: { c: CompanyRow; inRow?: boolean }) {
  const about = c.body?.length ? c.body.join(" ") : c.subtitle || c.excerpt;
  const label = "text-[12px] md:text-[13px] uppercase tracking-[0.08em] text-[#5a5d63]";
  const value = "mt-3 text-[15px] md:text-[16px] leading-[1.4] text-[#1C1D20]";

  return (
    <div className={inRow ? "px-4 pb-14 pt-12 md:px-[64px] md:pb-20 md:pt-16" : ""}>
      {/* Wordmark */}
      <p className="text-[20px] font-medium uppercase tracking-[0.12em] text-[#1C1D20]">{c.title}</p>

      <div className="mt-8 grid gap-12 md:mt-10 md:grid-cols-[minmax(0,620px)_1fr] md:gap-[72px] lg:gap-[100px]">
        {/* Left: the story */}
        <div>
          <p className="text-[26px] leading-[1.22] tracking-[-0.01em] text-[#1C1D20] md:text-[40px] md:leading-[1.2]">{about}</p>

          <span aria-hidden="true" className="mt-10 block h-px w-[54px] bg-[#c9ccd1]" />
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            {c.websiteUrl ? (
              <a
                href={c.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-[44px] items-center rounded-full border border-[#1C1D20]/40 px-5 text-[14px] text-[#1C1D20] transition-colors hover:border-[#3847FF] hover:text-[#3847FF]"
              >
                {domain(c.websiteUrl)}
              </a>
            ) : (
              <span className="inline-flex h-[44px] items-center rounded-full border border-[#dfe3e7] px-5 text-[14px] text-[#9a9da3]">Website coming soon</span>
            )}
          </div>

          <span aria-hidden="true" className="mt-6 block h-px w-[54px] bg-[#c9ccd1]" />
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="inline-flex h-[35px] items-center rounded-full bg-[#1C1D20] px-5 text-[12px] uppercase tracking-[0.08em] text-white">
              {sentenceCase(c.tag)}
            </span>
          </div>
        </div>

        {/* Right: short facts */}
        <dl className="grid grid-cols-2 gap-x-8 gap-y-8 self-start sm:grid-cols-3 md:pt-1">
          <div>
            <dt className={label}>Milestones</dt>
            <dd className={value}>{c.partneringSince ? `Partnering since ${c.partneringSince}` : "—"}</dd>
          </div>
          <div>
            <dt className={label}>Sector</dt>
            <dd className={value}>{sentenceCase(c.tag)}</dd>
          </div>
          <div>
            <dt className={label}>In short</dt>
            <dd className={value}>{c.subtitle || c.excerpt}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

/**
 * Tagline for the Companies page, in the manner of Sequoia's homepage line:
 * one quiet sentence with a hand-drawn underline and a circle that draw themselves in.
 */
const draw = (delay: number, len: number) => ({
  strokeDasharray: len,
  strokeDashoffset: len,
  animation: `tagline-draw 0.9s cubic-bezier(.6,.1,.3,1) ${delay}s forwards`,
});

export function CompaniesTagline() {
  return (
    <section className="flex w-full flex-col items-center px-4 pb-10 pt-14 md:pb-14 md:pt-20">
      <style>{`@keyframes tagline-draw{to{stroke-dashoffset:0}}@media (prefers-reduced-motion:reduce){.tagline-ink{animation:none!important;stroke-dashoffset:0!important}}`}</style>
      <p className="hero-rise text-[12px] uppercase tracking-[0.12em] text-[#5a5d63]">Our companies</p>
      <h1 className="hero-rise mt-5 max-w-[1200px] text-center text-[30px] font-normal leading-[1.2] tracking-[-0.015em] text-[#1C1D20] sm:text-[38px] lg:text-[46px]" style={{ animationDelay: "0.08s" }}>
        <span className="relative inline-block">
          Rooting for the
          <svg aria-hidden="true" viewBox="0 0 300 20" preserveAspectRatio="none" className="pointer-events-none absolute -bottom-[0.28em] left-[-2%] h-[0.42em] w-[104%] overflow-visible">
            <path className="tagline-ink" d="M2 12 C 40 4, 80 16, 120 9 S 210 4, 250 11 S 290 13, 298 6" fill="none" stroke="#3847FF" strokeWidth="2.4" strokeLinecap="round" style={draw(0.55, 320)} />
          </svg>
        </span>{" "}
        <span className="relative inline-block px-[0.08em]">
          daring
          <svg aria-hidden="true" viewBox="0 0 200 80" preserveAspectRatio="none" className="pointer-events-none absolute left-[-14%] top-[-22%] h-[144%] w-[128%] overflow-visible">
            <path
              className="tagline-ink"
              d="M150 8 C 110 -2, 40 2, 14 22 C -6 38, 10 66, 70 74 C 130 82, 196 66, 192 38 C 189 16, 150 6, 96 9"
              fill="none"
              stroke="#3847FF"
              strokeWidth="2.4"
              strokeLinecap="round"
              style={draw(1.25, 520)}
            />
          </svg>
        </span>{" "}
        who build legendary companies.
      </h1>
    </section>
  );
}

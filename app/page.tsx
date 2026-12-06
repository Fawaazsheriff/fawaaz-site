import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AreasOfFocus } from "@/components/sections/AreasOfFocus";
import { InsightsList } from "@/components/sections/InsightsList";
import { StoryHero } from "@/components/sections/story/StoryHero";
import { WhoIAm } from "@/components/sections/WhoIAm";
import { LogoMarquee } from "@/components/sections/LogoMarquee";

// Refresh the homepage every minute so new insights from the admin panel appear without a redeploy.
export const revalidate = 60;

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col w-full bg-[#f9f9f9] relative">
      <div className="flex-1 flex flex-col w-full relative bg-[#fdfbf9]">
        <Navbar />

        <main className="flex-1 w-full relative">
          {/* Cover: FT-style scroll story */}
          <StoryHero />

          {/* Content sheet */}
          <div className="relative z-10 w-full bg-[#f4f6f8] pt-[8px] overflow-clip">
            <LogoMarquee />
            <WhoIAm />
            <AreasOfFocus />
            <InsightsList />
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}

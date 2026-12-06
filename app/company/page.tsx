import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { connectDB } from "@/lib/mongodb";
import Company from "@/lib/models/Company";
import { CompaniesExplorer } from "@/components/sections/CompaniesExplorer";
import type { CompanyRow } from "@/components/sections/CompanyProfile";

async function getCompanies(): Promise<CompanyRow[]> {
  try {
    await connectDB();
    const data = await Company.find().sort({ createdAt: -1 }).lean();
    return JSON.parse(JSON.stringify(data));
  } catch {
    return [];
  }
}

export default async function CompanyPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const params = await searchParams;
  const companies = await getCompanies();

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-white">
      <Navbar />

      <main className="w-full flex-1 pb-24 md:pb-32">
        {/* Title */}
        <section className="flex w-full justify-center px-4 pb-[72px] pt-[88px] md:pb-[110px] md:pt-[130px]">
          <h1 className="hero-rise text-center text-[52px] font-normal uppercase leading-none tracking-[0.06em] text-[#1C1D20] sm:text-[80px] lg:text-[120px]">
            Our companies
          </h1>
        </section>

        {companies.length ? (
          <CompaniesExplorer companies={companies} initialView={params.view === "all" ? "all" : "spotlights"} />
        ) : (
          <p className="px-4 py-20 text-center text-[15px] text-[#767676]">No companies yet. Add companies from the admin dashboard.</p>
        )}
      </main>

      <Footer />
    </div>
  );
}

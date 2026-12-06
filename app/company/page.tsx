import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { connectDB } from "@/lib/mongodb";
import Company from "@/lib/models/Company";
import { CompaniesExplorer } from "@/components/sections/CompaniesExplorer";
import { CompaniesTagline } from "@/components/sections/CompaniesTagline";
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
        <CompaniesTagline />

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

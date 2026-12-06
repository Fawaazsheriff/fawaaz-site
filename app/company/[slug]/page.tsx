import { notFound } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { connectDB } from "@/lib/mongodb";
import Company from "@/lib/models/Company";
import { CompanyProfile, type CompanyRow } from "@/components/sections/CompanyProfile";

export default async function CompanyDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  await connectDB();
  const data = await Company.findOne({ slug }).lean();
  if (!data) notFound();
  const company: CompanyRow = JSON.parse(JSON.stringify(data));

  return (
    <div className="flex min-h-screen w-full flex-col bg-white">
      <Navbar />

      <main className="w-full flex-1 px-4 pb-24 pt-14 md:px-12 md:pb-32 md:pt-[88px]">
        <CompanyProfile c={company} />

        <div className="mt-16 border-t border-[#dfe3e7] pt-6">
          <Link href="/company" className="group inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.08em] text-[#1C1D20] hover:text-[#3847FF]">
            <span aria-hidden="true" className="transition-transform group-hover:-translate-x-1">←</span>
            All companies
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}

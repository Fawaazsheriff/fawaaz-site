import type { Metadata } from "next";
import localFont from "next/font/local";
import { TopBanner } from "@/components/layout/TopBanner";
import "./globals.css";

// Pentagram-style typography: one neutral grotesk, regular weight, slightly tight.
// Inter Tight is served from the site itself so builds never depend on fetching Google Fonts.
const inter = localFont({
  variable: "--font-inter",
  display: "swap",
  src: [
    { path: "./fonts/inter-tight-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/inter-tight-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://fawaazsheriff.netlify.app"),
  title: "Fawaaz Sheriff",
  description: "Fawaaz Sheriff on the businesses and industries defining India's next decade: AI, semiconductors, space, defence and aerospace.",
  openGraph: {
    title: "Fawaaz Sheriff",
    description: "Investing in the businesses and industries defining the next decade.",
    url: "https://fawaazsheriff.netlify.app",
    siteName: "Fawaaz Sheriff",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} antialiased`}
      >
        <TopBanner />
        {children}
      </body>
    </html>
  );
}

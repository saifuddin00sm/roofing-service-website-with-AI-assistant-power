import type { Metadata, Viewport } from "next";
import { Archivo, Public_Sans } from "next/font/google";
import { company, faqs } from "@/lib/company";
import "./globals.css";

const display = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-display",
  display: "swap",
});

const body = Public_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${company.name} | Roof replacement, repair and hail damage in Denver`,
  description:
    "Denver-metro roofing contractor. Free inspections within 48 hours, insurance claim help, and a 25-year workmanship warranty on every replacement.",
  openGraph: {
    title: company.name,
    description: "Roof replacement, leak repair and hail damage restoration across the Denver metro.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#18212B",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "RoofingContractor",
      name: company.name,
      telephone: company.phone,
      email: company.email,
      foundingDate: String(company.founded),
      address: {
        "@type": "PostalAddress",
        streetAddress: "4820 Brighton Blvd",
        addressLocality: "Denver",
        addressRegion: "CO",
        postalCode: "80216",
        addressCountry: "US",
      },
      areaServed: "Denver metropolitan area",
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: company.stats.rating,
        reviewCount: company.stats.reviews,
      },
      openingHours: ["Mo-Fr 07:00-18:00", "Sa 08:00-14:00"],
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}

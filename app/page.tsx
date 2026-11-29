import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HomeClient } from "@/components/HomeClient";
import { INITIAL_DATABASE } from "@/lib/seed";

export const metadata: Metadata = {
  title: "Kemari Wedding Organizer Surabaya | Luxury Bespoke Wedding Planner",
  description:
    "Wedding Organizer mewah terpercaya di Surabaya. Paket Intimate, All-In Luxury, Adat & Modern lengkap dengan Dashboard Klien eksklusif untuk countdown, budget, RSVP, dan seating chart.",
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: INITIAL_DATABASE.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Navbar />
      <main className="flex-1">
        <HomeClient />
      </main>
      <Footer />
    </>
  );
}

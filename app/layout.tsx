import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

const SITE_URL = "https://kemariwedding.id";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Kemari Wedding Organizer Surabaya | Luxury Wedding Planner & Portal Klien",
    template: "%s | Kemari Wedding Organizer Surabaya",
  },
  description:
    "Kemari Wedding Organizer adalah wedding planner & organizer luxury terpercaya di Surabaya. Melayani paket All-In Luxury, Intimate Garden, Adat & Modern dengan Dashboard Klien eksklusif.",
  keywords: [
    "Kemari Wedding Organizer",
    "Wedding Organizer Surabaya",
    "Wedding Planner Surabaya",
    "WO Luxury Surabaya",
    "Paket Pernikahan Surabaya",
    "Wedding Organizer Jawa Timur",
    "Intimate Wedding Surabaya",
    "Ballroom Wedding Surabaya",
  ],
  authors: [{ name: "Kemari Wedding Organizer" }],
  creator: "Kemari Wedding Organizer",
  publisher: "Kemari Wedding Organizer Surabaya",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/images/logo.png",
    apple: "/images/logo.png",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: SITE_URL,
    siteName: "Kemari Wedding Organizer",
    title: "Kemari Wedding Organizer Surabaya | Luxury Bespoke Wedding Planner",
    description:
      "Wujudkan perayaan pernikahan mewah, tenang, dan terkurasi di Surabaya bersama Kemari Wedding Organizer dengan Dashboard Pemantauan Klien terpadu.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kemari Wedding Organizer Surabaya",
    description:
      "Bespoke Luxury Wedding Planner & Client Portal di Surabaya, Jawa Timur.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITE_URL}/#organization`,
    name: "Kemari Wedding Organizer",
    description:
      "Wedding Organizer & Luxury Wedding Planner profesional di Surabaya untuk pernikahan Intimate, Adat Jawa, Chinese Banquet, dan Grand Ballroom.",
    url: SITE_URL,
    logo: `${SITE_URL}/images/logo.png`,
    image: `${SITE_URL}/images/logo.png`,
    telephone: "+62-812-3456-7890",
    email: "concierge@kemariwedding.id",
    priceRange: "Rp 22.500.000 - Rp 295.000.000+",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Jl. Darmo Permai Selatan No. 48, Dukuhpakis",
      addressLocality: "Surabaya",
      addressRegion: "Jawa Timur",
      postalCode: "60226",
      addressCountry: "ID",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: -7.289166,
      longitude: 112.697458,
    },
    areaServed: [
      { "@type": "City", name: "Surabaya" },
      { "@type": "City", name: "Sidoarjo" },
      { "@type": "City", name: "Gresik" },
      { "@type": "State", name: "Jawa Timur" },
    ],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "10:00",
        closes: "19:00",
      },
    ],
    sameAs: ["https://www.instagram.com/kemari.wedding"],
  };

  return (
    <html
      lang="id"
      className={`${cormorant.variable} ${jakarta.variable} ${jetbrains.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-ivory text-espresso font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}

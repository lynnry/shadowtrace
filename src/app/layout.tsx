import type { Metadata, Viewport } from "next";
import {
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";
import { PROFILE } from "@/data/profile";
import { CONTACT_LINKS } from "@/data/contact";
import { sanitizeExternalUrl } from "@/lib/security";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from "@/lib/site";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#05070D",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: SITE_TITLE,
    template: "%s | Aulia Rahmania Falah",
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  keywords: [
    "Aulia Rahmania Falah",
    "Informatics Engineering",
    "ITERA",
    "Frontend Developer",
    "Cybersecurity Enthusiast",
    "Kali Linux",
    "Next.js Portfolio",
  ],
  authors: [{ name: "Aulia Rahmania Falah" }],
  creator: "Aulia Rahmania Falah",
  appleWebApp: {
    capable: true,
    title: "Shadowtrace",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title: SITE_TITLE,
    description:
      "Building digital experiences, exploring technology, and learning how to make the digital world more secure.",
    siteName: "Aulia Rahmania Falah — Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Aulia Rahmania Falah — Frontend Developer & Cybersecurity Enthusiast",
    description:
      "Informatics Engineering Student at ITERA | Frontend Developer | Cybersecurity Enthusiast",
  },
  robots: {
    index: true,
    follow: true,
  },
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const verifiedSameAs = CONTACT_LINKS.map((link) =>
    sanitizeExternalUrl(link.href)
  ).filter((href): href is string => Boolean(href));

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: PROFILE.name,
        description: PROFILE.subtitle,
        url: `${SITE_URL}/`,
        affiliation: {
          "@type": "CollegeOrUniversity",
          name: PROFILE.education.institution,
        },
        knowsAbout: PROFILE.interests,
        ...(verifiedSameAs.length > 0 ? { sameAs: verifiedSameAs } : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: "en",
        publisher: { "@id": `${SITE_URL}/#person` },
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${spaceGrotesk.variable} ${jetBrainsMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#05070D] text-slate-100 flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}

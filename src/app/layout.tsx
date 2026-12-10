import type { Metadata, Viewport } from "next";
import {
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";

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
  title: {
    default: "Aulia Rahmania Falah — Frontend Developer & Cybersecurity Enthusiast",
    template: "%s | Aulia Rahmania Falah",
  },
  description:
    "Personal developer portfolio of Aulia Rahmania Falah, an Informatics Engineering student at Institut Teknologi Sumatera (ITERA) focused on Frontend Development, Software Engineering, and Cybersecurity.",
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
  openGraph: {
    type: "website",
    locale: "en_US",
    title: "Aulia Rahmania Falah — Frontend Developer & Cybersecurity Enthusiast",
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
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${spaceGrotesk.variable} ${jetBrainsMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#05070D] text-slate-100 flex flex-col">
        {children}
      </body>
    </html>
  );
}

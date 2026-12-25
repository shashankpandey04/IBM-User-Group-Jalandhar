import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Suspense } from "react";
import { cn } from "@/lib/utils";
import AnnouncementBanner from "@/components/AnnouncementBanner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const plusJakartaSans = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500"],
  display: "swap",
});

const SITE_URL = "https://ibmjalandhar.vercel.app";

export const viewport: Viewport = {
  themeColor: "#FAF8F5",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: "/ibmug.png",
    shortcut: "/ibmug.png",
    apple: "/ibmug.png",
  },
  title: {
    default: "IBM User Group Jalandhar — AI, Hybrid Cloud & Open Source Community",
    template: "%s | IBM User Group Jalandhar",
  },
  description:
    "An open, practitioner-led developer community in Jalandhar, Punjab exploring watsonx, Applied AI, Hybrid Cloud, OpenShift, Qiskit, and Open Source systems. Event infrastructure powered by Cuebase Events.",
  keywords: [
    "IBM User Group Jalandhar",
    "IBM UG Jalandhar",
    "IBM TechXchange Jalandhar",
    "developer community Punjab",
    "watsonx Jalandhar",
    "OpenShift",
    "Qiskit",
    "Quantum Computing",
    "Hybrid Cloud",
    "Open Source",
    "Cuebase Events",
    "tech meetup Jalandhar",
  ],
  authors: [{ name: "IBM User Group Jalandhar" }],
  creator: "IBM User Group Jalandhar",
  publisher: "IBM User Group Jalandhar",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "IBM User Group Jalandhar",
    title: "IBM User Group Jalandhar — AI, Hybrid Cloud & Open Source",
    description:
      "Where Jalandhar's curious builders explore AI & cloud. Practitioner-led workshops, labs, and open engineering conversations in Punjab.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "IBM User Group Jalandhar",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "IBM User Group Jalandhar",
    description:
      "An open, practitioner-led developer community in Jalandhar, Punjab exploring AI, Hybrid Cloud, Qiskit, and Open Source.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={cn(
        "h-full scroll-smooth antialiased",
        plusJakartaSans.variable,
        inter.variable,
        jetbrainsMono.variable
      )}
    >
      <body className="flex min-h-full flex-col bg-[#FAF8F5] font-sans text-[#1A1918] selection:bg-[#FFF0EC] selection:text-[#F05A3E]">
        <Suspense fallback={null}>
          <AnnouncementBanner />
        </Suspense>
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
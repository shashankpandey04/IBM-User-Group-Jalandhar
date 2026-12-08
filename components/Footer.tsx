"use client";

import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";

const NAVIGATE_LINKS = [
  { label: "Focus Areas", href: "/#tracks" },
  { label: "Organisers", href: "/#team" },
];

const COMMUNITY_LINKS = [
  { label: "IBM TechXchange", href: "https://community.ibm.com" },
  { label: "LinkedIn", href: "https://linkedin.com" },
  { label: "GitHub", href: "https://github.com" },
];

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative z-10 bg-black text-[#FBF9F5] rounded-t-[2.5rem] pt-20 pb-12 sm:pt-28 sm:pb-16">
      <div className="w-full px-6 sm:px-10 lg:px-16 xl:px-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10 pb-16 sm:pb-24 border-b border-white/12">
          <div className="max-w-3xl">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#5B8EFF]">
              Open to All Builders
            </p>

            <h2 className="mt-4 text-4xl sm:text-6xl xl:text-[68px] font-medium tracking-[-0.035em] text-[#FBF9F5] leading-[1.05]">
              Be part of Jalandhar&apos;s{" "}
              <span className="font-serif italic font-normal text-[#5B8EFF] tracking-normal">
                growing tech circle.
              </span>
            </h2>

            <p className="mt-6 text-base sm:text-lg text-[#9A9EA8] leading-[1.7] max-w-xl">
              Whether you are writing your first cloud deployment or
              architecting production AI systems, there is a seat for you here.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <a
              href="https://community.ibm.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#FBF9F5] px-7 text-sm font-medium text-[#14151A] hover:bg-[#5B8EFF] hover:text-black transition-colors"
            >
              <span>Join on IBM TechXchange</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div className="py-14 sm:py-16 grid grid-cols-1 md:grid-cols-12 gap-12 items-start border-b border-white/12">
          <div className="md:col-span-6 space-y-4">
            <Link href="/" className="inline-flex items-baseline gap-2 group">
              <span className="h-2 w-2 rounded-full bg-[#5B8EFF] self-center transition-transform duration-300 group-hover:scale-125" />
              <span className="text-base font-medium tracking-tight text-[#FBF9F5]">
                IBM User Group
              </span>
              <span className="font-serif italic text-lg text-[#9A9EA8]">
                Jalandhar
              </span>
            </Link>

            <p className="text-sm text-[#9A9EA8] max-w-md leading-relaxed">
              An independent, practitioner-led developer community in Jalandhar,
              Punjab exploring AI, Hybrid Cloud, and Open Source.
            </p>

            <p className="text-xs uppercase tracking-[0.16em] text-white/40 pt-1">
              Jalandhar • Punjab • India
            </p>
          </div>

          <div className="md:col-span-3 space-y-4">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-white/45">
              Navigate
            </p>
            <ul className="space-y-3">
              {NAVIGATE_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-[#B5B9C4] hover:text-[#FBF9F5] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-4">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-white/45">
              Connect
            </p>
            <ul className="space-y-3">
              {COMMUNITY_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-[#B5B9C4] hover:text-[#5B8EFF] transition-colors"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-white/45">
          <div className="space-y-1">
            <p>© 2026 IBM User Group Jalandhar. Independent community chapter.</p>
            <p>
              IBM, the IBM logo, and watsonx are trademarks of International
              Business Machines Corp.
            </p>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-medium text-[#FBF9F5] hover:border-[#5B8EFF] hover:text-[#5B8EFF] transition-colors cursor-pointer shrink-0"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
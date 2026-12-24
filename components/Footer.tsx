"use client";

import Link from "next/link";
import { ArrowUp, Ticket, ArrowUpRight, Coffee } from "@phosphor-icons/react";

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="border-t-[1.5px] border-[#1A1918]/15 bg-[#FAF8F5]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F05A3E]" />
              <span className="font-display text-lg font-extrabold tracking-tight text-[#1A1918]">
                IBM User Group
              </span>
              <span className="rounded-full border border-[#1A1918] bg-[#FFD866] px-2.5 py-0.5 text-[10px] font-bold text-[#2B2308]">
                Jalandhar
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#5E5A54]">
              Jalandhar&apos;s friendliest developer hangout for AI, Hybrid
              Cloud, Quantum, and Open Source. Zero boring corporate decks —
              just builders, demos, and chai.
            </p>

            <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B857C]">
              <Coffee size={14} weight="duotone" className="text-[#F05A3E]" />
              Jalandhar · Punjab · India
            </p>

            {/* Exclusive Event Partner Badge */}
            <div className="mt-5">
              <a
                href="https://cuebase.netlify.app"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#1A1918] bg-white px-4 py-2 text-xs font-bold text-[#1A1918] shadow-[2px_2px_0px_#1A1918] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#FFF0EC] hover:shadow-[3px_3px_0px_#1A1918]"
              >
                <Ticket size={15} weight="duotone" className="text-[#F05A3E]" />
                <span className="text-[#5E5A54] font-semibold">
                  Exclusive Event Partner:
                </span>
                <span className="text-[#1A1918] group-hover:text-[#F05A3E]">
                  Cuebase Events
                </span>
                <ArrowUpRight
                  size={13}
                  weight="bold"
                  className="text-[#5E5A54] group-hover:text-[#F05A3E]"
                />
              </a>
            </div>
          </div>

          {/* Navigate Column */}
          <div className="md:col-span-3 md:col-start-7">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#8B857C]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm font-semibold text-[#5E5A54]">
              <li>
                <Link
                  href="/#tracks"
                  className="transition-colors hover:text-[#F05A3E]"
                >
                  Focus Areas
                </Link>
              </li>
              <li>
                <Link
                  href="/events"
                  className="transition-colors hover:text-[#F05A3E]"
                >
                  Events
                </Link>
              </li>
              <li>
                <Link
                  href="/speakers"
                  className="transition-colors hover:text-[#F05A3E]"
                >
                  Speakers
                </Link>
              </li>
              <li>
                <Link
                  href="/track-leads"
                  className="transition-colors hover:text-[#F05A3E]"
                >
                  Track Leads
                </Link>
              </li>
              <li>
                <Link
                  href="/campus"
                  className="transition-colors hover:text-[#F05A3E]"
                >
                  Campus Chapters
                </Link>
              </li>
              <li>
                <Link
                  href="/apply"
                  className="transition-colors hover:text-[#F05A3E]"
                >
                  Apply &amp; CFP
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect Column */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#8B857C]">
              Hang out with us
            </h3>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href="https://cuebase.netlify.app"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918]/20 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1A1918] transition-all hover:border-[#1A1918] hover:bg-[#FFF0EC] hover:shadow-[2px_2px_0px_#1A1918]"
              >
                Cuebase
                <ArrowUpRight size={12} weight="bold" />
              </a>
              <a
                href="https://linkedin.com/in/shashankpandey04"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918]/20 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1A1918] transition-all hover:border-[#1A1918] hover:bg-[#DCEEFF] hover:shadow-[2px_2px_0px_#1A1918]"
              >
                LinkedIn
                <ArrowUpRight size={12} weight="bold" />
              </a>
              <a
                href="https://github.com/shashankpandey04"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918]/20 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1A1918] transition-all hover:border-[#1A1918] hover:bg-[#D7F0E0] hover:shadow-[2px_2px_0px_#1A1918]"
              >
                GitHub
                <ArrowUpRight size={12} weight="bold" />
              </a>
              <a
                href="https://community.ibm.com/community/user/home"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918]/20 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1A1918] transition-all hover:border-[#1A1918] hover:bg-[#E8E0FF] hover:shadow-[2px_2px_0px_#1A1918]"
              >
                IBM Community
                <ArrowUpRight size={12} weight="bold" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-[#E8E3D9] pt-7 text-xs text-[#5E5A54] md:flex-row md:items-center">
          <div className="space-y-1">
            <p className="font-medium">
              © 2026 IBM User Group Jalandhar. Independent community chapter.
            </p>
            <p className="text-[11px] text-[#8B857C]">
              IBM, the IBM logo, and watsonx are trademarks of International
              Business Machines Corp.
            </p>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex w-fit items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-white px-4 py-2 text-xs font-bold text-[#1A1918] shadow-[2px_2px_0px_#1A1918] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#FFD866]"
          >
            Back to top
            <ArrowUp size={13} weight="bold" />
          </button>
        </div>
      </div>
    </footer>
  );
}

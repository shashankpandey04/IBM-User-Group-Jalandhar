"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Focus Areas", href: "/#tracks" },
  { label: "Organisers", href: "/#team" },
  { label: "Campus", href: "/campus" },
];

const CTA = {
  label: "Join Chapter",
  href: "https://community.ibm.com/community/user/usergroup?CommunityKey=8724c4a9-0493-44ca-9bcd-01a1c7087f50",
};

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full bg-[#FBF9F5]/80 backdrop-blur-xl">
      <div className="w-full px-6 sm:px-10 lg:px-16 xl:px-24 h-20 flex items-center justify-between">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="inline-flex items-baseline gap-2 group"
        >
          <span className="h-2 w-2 rounded-full bg-[#2563EB] self-center transition-transform duration-300 group-hover:scale-125" />
          <span className="text-[15px] font-medium tracking-tight text-[#14151A]">
            IBM User Group
          </span>
          <span className="font-serif italic text-lg text-[#6B6E77]">
            Jalandhar
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-10">
          {NAV_LINKS.map((item) => {
            const isCurrent = pathname === item.href;

            return (
              <Link
                key={item.label}
                href={item.href}
                className={`text-sm transition-colors ${
                  isCurrent
                    ? "font-medium text-[#2563EB]"
                    : "text-[#5C5F68] hover:text-[#14151A]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center">
          <a
            href={CTA.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#14151A] px-5 text-sm font-medium text-[#FBF9F5] hover:bg-[#2563EB] transition-colors"
          >
            <span>{CTA.label}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-[#14151A] cursor-pointer"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-[#FBF9F5]/95 backdrop-blur-xl px-6 sm:px-10 pb-8 pt-2">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => {
              const isCurrent = pathname === item.href;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`py-2 text-base font-medium ${
                    isCurrent ? "text-[#2563EB]" : "text-[#14151A]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <a
              href={CTA.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#14151A] px-5 text-sm font-medium text-[#FBF9F5]"
            >
              <span>{CTA.label}</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
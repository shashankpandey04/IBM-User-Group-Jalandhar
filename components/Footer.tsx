"use client";

import Link from "next/link";
import { ArrowUp, Ticket, ArrowUpRight } from "@phosphor-icons/react";

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-mist">
      <div className="mx-auto max-w-7xl px-6 py-16 md:px-10">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-cobalt" />
              <span className="font-display text-lg font-bold tracking-tight text-ink">
                IBM User Group
              </span>
              <span className="meta-label text-ink-muted">Jalandhar</span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-muted">
              An independent, practitioner-led developer community in Jalandhar,
              Punjab exploring AI, Hybrid Cloud, and Open Source.
            </p>

            <p className="meta-label mt-4 text-[10px] text-ink-subtle">
              Jalandhar • Punjab • India
            </p>

            {/* Exclusive Event Partner Badge */}
            <div className="mt-6">
              <a
                href="https://cuebase.netlify.app"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 rounded-full border border-border-hairline bg-surface px-3.5 py-1.5 transition-colors hover:border-cobalt/40"
              >
                <Ticket size={14} weight="duotone" className="text-cobalt" />
                <span className="meta-label text-[10px] text-ink-muted">
                  Exclusive Event Partner:
                </span>
                <span className="text-xs font-medium text-ink group-hover:text-cobalt">
                  Cuebase Events
                </span>
                <ArrowUpRight
                  size={12}
                  weight="bold"
                  className="text-ink-subtle group-hover:text-cobalt"
                />
              </a>
            </div>
          </div>

          {/* Navigate Column */}
          <div className="md:col-span-3 md:col-start-7">
            <h3 className="meta-label text-ink-subtle">Navigate</h3>
            <ul className="mt-4 space-y-3 text-sm font-medium text-ink-muted">
              <li>
                <Link
                  href="/#tracks"
                  className="transition-colors hover:text-ink"
                >
                  Focus Areas
                </Link>
              </li>
              <li>
                <Link
                  href="/events"
                  className="transition-colors hover:text-ink"
                >
                  Events
                </Link>
              </li>
              <li>
                <Link
                  href="/speakers"
                  className="transition-colors hover:text-ink"
                >
                  Speakers
                </Link>
              </li>
              <li>
                <Link
                  href="/#organisers"
                  className="transition-colors hover:text-ink"
                >
                  Organisers
                </Link>
              </li>
              <li>
                <Link
                  href="/track-leads"
                  className="transition-colors hover:text-ink"
                >
                  Track Leads
                </Link>
              </li>
              <li>
                <Link
                  href="/campus"
                  className="transition-colors hover:text-ink"
                >
                  Campus &amp; Leads
                </Link>
              </li>
              <li>
                <Link
                  href="/apply"
                  className="transition-colors hover:text-ink"
                >
                  Apply &amp; CFP
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect Column */}
          <div className="md:col-span-3">
            <h3 className="meta-label text-ink-subtle">Connect</h3>
            <ul className="mt-4 space-y-3 text-sm font-medium text-ink-muted">
              <li>
                <a
                  href="https://community.ibm.com/community/user/home"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-ink"
                >
                  IBM TechXchange
                  <ArrowUpRight size={12} weight="bold" />
                </a>
              </li>
              <li>
                <a
                  href="https://linkedin.com/in/shashankpandey04"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-ink"
                >
                  LinkedIn
                  <ArrowUpRight size={12} weight="bold" />
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/shashankpandey04"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-ink"
                >
                  GitHub
                  <ArrowUpRight size={12} weight="bold" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-14 flex flex-col justify-between gap-4 border-t border-border-hairline pt-8 text-xs text-ink-muted md:flex-row md:items-center">
          <div className="space-y-1">
            <p>© 2026 IBM User Group Jalandhar. Independent community chapter.</p>
            <p className="text-[11px] text-ink-subtle">
              IBM, the IBM logo, and watsonx are trademarks of International
              Business Machines Corp.
            </p>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border-hairline bg-surface px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-cobalt/40 hover:text-cobalt"
          >
            Back to top
            <ArrowUp size={13} weight="bold" />
          </button>
        </div>
      </div>
    </footer>
  );
}
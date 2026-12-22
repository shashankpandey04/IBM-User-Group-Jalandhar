"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  ArrowDown,
  MapPin,
  Ticket,
  Code,
} from "@phosphor-icons/react";
import BlurText from "@/components/BlurText";
import Magnet from "@/components/Magnet";

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border-hairline bg-canvas">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 py-20 md:px-10 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-7">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border-hairline bg-surface px-3.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-cobalt" />
            <span className="meta-label text-ink-muted">
              IBM TechXchange • Jalandhar
            </span>
          </div>

          <BlurText
            text="Where Jalandhar's curious builders explore AI & cloud."
            delay={45}
            animateBy="words"
            direction="bottom"
            className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]"
          />
          
          <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
            An open, practitioner-led developer community in Punjab — built for
            learning together, shipping real systems, and sharing what works.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <Magnet padding={30} magnetStrength={4}>
              <a
                href="https://community.ibm.com/community/user/home"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-cobalt px-6 py-3 text-sm font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-cobalt-hover"
              >
                Join the Chapter
                <ArrowUpRight size={16} weight="bold" />
              </a>
            </Magnet>

            <Link
              href="#tracks"
              className="inline-flex items-center gap-2 rounded-full border border-border-hairline bg-surface px-6 py-3 text-sm font-medium text-ink transition-all hover:-translate-y-0.5 hover:border-border-strong"
            >
              Explore Tracks
              <ArrowDown size={15} weight="regular" className="text-ink-muted" />
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-border-hairline pt-6 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={15} weight="duotone" className="text-cobalt" />
              Jalandhar, Punjab • Est. 2026
            </span>
            <span className="hidden text-border-strong sm:inline">|</span>
            <a
              href="https://cuebase.netlify.app"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1.5 rounded-full border border-border-hairline bg-surface px-3 py-1 transition-colors hover:border-cobalt/40"
            >
              <Ticket size={14} weight="duotone" className="text-cobalt" />
              <span className="meta-label text-[10px] text-ink-muted">
                Event Partner:
              </span>
              <span className="font-medium text-ink group-hover:text-cobalt">
                Cuebase Events
              </span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-blueprint-dots relative flex min-h-85 flex-col justify-between rounded-2xl border border-border-hairline bg-surface p-8">
            <div className="flex items-center justify-between">
              <span className="meta-label text-ink-muted">Chapter 01</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-border-hairline bg-canvas text-cobalt">
                <Code size={18} weight="duotone" />
              </div>
            </div>

            <div className="my-10">
              <p className="font-display text-3xl font-semibold leading-tight tracking-tight text-ink">
                Learn together.
                <br />
                <span className="text-cobalt">Build in the open.</span>
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-border-hairline pt-4">
              <span className="text-xs font-medium text-ink-muted">
                Open to students, developers &amp; architects
              </span>
              <span className="meta-label text-[10px] text-ink-subtle">
                PB / IN
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
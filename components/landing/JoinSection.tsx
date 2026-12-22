"use client";

import { ArrowUpRight } from "@phosphor-icons/react";
import Magnet from "@/components/Magnet";
import AnimatedContent from "@/components/AnimatedContent";

export default function JoinSection() {
  return (
    <section className="border-b border-border-hairline bg-canvas py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <AnimatedContent distance={24} direction="vertical" duration={0.6}>
          <div className="bg-blueprint-dots relative overflow-hidden rounded-2xl border border-border-hairline bg-surface px-8 py-14 text-center md:px-16 md:py-20">
            <span className="meta-label text-cobalt">Open to All Builders</span>

            <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
              Be part of Jalandhar&apos;s growing tech circle.
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-ink-muted">
              Whether you are writing your first cloud deployment or
              architecting production AI systems, there is a seat for you here.
            </p>

            <div className="mt-9 flex justify-center">
              <Magnet padding={35} magnetStrength={4}>
                <a
                  href="https://community.ibm.com/community/user/home"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-cobalt px-7 py-3.5 text-sm font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-cobalt-hover"
                >
                  Join on IBM TechXchange
                  <ArrowUpRight size={16} weight="bold" />
                </a>
              </Magnet>
            </div>
          </div>
        </AnimatedContent>
      </div>
    </section>
  );
}
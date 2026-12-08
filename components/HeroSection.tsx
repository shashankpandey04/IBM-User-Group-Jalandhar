"use client";

import { useRef } from "react";
import Link from "next/link";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";

const HERO_IMAGE_URL = "";

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    mass: 0.35,
  });

  const leftY = useTransform(smoothProgress, [0, 1], [0, -48]);
  const rightY = useTransform(smoothProgress, [0, 1], [0, -88]);
  const rightScale = useTransform(smoothProgress, [0, 1], [1, 0.94]);
  const contentOpacity = useTransform(smoothProgress, [0.18, 0.88], [1, 0]);
  const cueOpacity = useTransform(smoothProgress, [0, 0.25], [1, 0]);

  return (
    <section
      ref={sectionRef}
      className="relative h-[145vh] bg-[#FBF9F5] text-[#14151A]"
    >
      <div className="sticky top-20 h-[calc(100vh-5rem)] overflow-hidden flex flex-col justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/4 h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(219,234,254,0.75)_0%,rgba(251,249,245,0)_70%)] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 right-10 h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle,rgba(254,235,220,0.75)_0%,rgba(251,249,245,0)_70%)] blur-2xl"
        />

        <motion.div
          style={{ opacity: contentOpacity }}
          className="relative w-full px-6 sm:px-10 lg:px-16 xl:px-24 pt-8 pb-10 flex-1 flex flex-col justify-between"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 xl:gap-20 items-center my-auto">
            <motion.div
              style={{ y: leftY }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7"
            >
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#2563EB]">
                IBM TechXchange • Jalandhar
              </p>

              <h1 className="mt-5 text-4xl sm:text-6xl xl:text-[76px] font-medium tracking-[-0.035em] text-[#14151A] leading-[1.03]">
                Where Jalandhar&apos;s{" "}
                <span className="font-serif italic font-normal text-[#2563EB] tracking-normal">
                  curious builders
                </span>{" "}
                explore AI &amp; cloud.
              </h1>

              <p className="mt-6 text-base sm:text-lg text-[#5C5F68] max-w-xl leading-[1.7]">
                An open, practitioner-led developer community in Punjab—built
                for learning together, shipping real systems, and sharing what
                works.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <a
                  href="https://community.ibm.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#14151A] px-7 text-sm font-medium text-[#FBF9F5] hover:bg-[#2563EB] transition-colors"
                >
                  <span>Join the Chapter</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                <Link
                  href="#tracks"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-white/80 backdrop-blur px-6 text-sm font-medium text-[#14151A] hover:bg-white transition-colors"
                >
                  <span>Explore Tracks</span>
                  <ArrowRight className="h-4 w-4 text-[#6B6E77]" />
                </Link>
              </div>
            </motion.div>

            <motion.div
              style={{ y: rightY, scale: rightScale }}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.8,
                delay: 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="lg:col-span-5"
            >
              <div className="relative overflow-hidden rounded-[2rem] aspect-[4/3] bg-gradient-to-br from-[#EDF3FF] via-[#F8F5F0] to-[#FCEEE5] shadow-[0_28px_65px_-28px_rgba(20,21,26,0.14)] flex flex-col justify-between p-8 sm:p-10">
                {HERO_IMAGE_URL ? (
                  <img
                    src={HERO_IMAGE_URL}
                    alt="IBM User Group Jalandhar"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-12 -bottom-12 h-60 w-60 rounded-full bg-white/60 blur-xl"
                    />

                    <div className="relative flex items-center justify-between text-xs text-[#6B6E77]">
                      <span>Jalandhar, Punjab</span>
                      <span>Est. 2026</span>
                    </div>

                    <p className="relative font-serif italic text-3xl sm:text-4xl xl:text-[42px] text-[#14151A] leading-tight">
                      Learn together.
                      <br />
                      Build in the open.
                    </p>
                  </>
                )}
              </div>
            </motion.div>
          </div>

          <motion.div
            style={{ opacity: cueOpacity }}
            className="flex items-center justify-between text-xs text-[#8D919B]"
          >
            <span>Open to students, developers &amp; architects</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#5C5F68]">
              <span>Scroll</span>
              <ArrowDown className="h-3.5 w-3.5 text-[#2563EB]" />
            </span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
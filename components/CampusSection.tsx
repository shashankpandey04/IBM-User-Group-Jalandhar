"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const CAMPUS_FORMATS = [
  {
    index: "01",
    title: "Hands-On Labs",
    detail:
      "Guided sessions on watsonx, OpenShift, and Qiskit tailored for student builders.",
  },
  {
    index: "02",
    title: "Practitioner Talks",
    detail:
      "Candid architecture walkthroughs and career conversations with engineers.",
  },
  {
    index: "03",
    title: "Campus Co-Hosting",
    detail:
      "Partnering with university clubs and departments across Jalandhar and Punjab.",
  },
];

export default function CampusSection() {
  return (
    <motion.section
      id="campus"
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 bg-[#FBF9F5] text-[#14151A] pt-8 pb-28 sm:pt-12 sm:pb-36"
    >
      <div className="w-full px-6 sm:px-10 lg:px-16 xl:px-24">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#EDF3FF] via-[#F8F5F0] to-[#FCEEE5] px-8 py-14 sm:px-14 lg:px-20 sm:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -bottom-16 h-80 w-80 rounded-full bg-white/65 blur-2xl"
          />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-12 xl:gap-20 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#2563EB]">
                <span>Campus Outreach</span>
                <span className="text-[#14151A]/25">•</span>
                <span className="text-[#5C5F68]">Coming Soon</span>
              </div>

              <h2 className="mt-4 text-3xl sm:text-5xl xl:text-[58px] font-medium tracking-[-0.03em] text-[#14151A] leading-[1.07]">
                Bring IBM User Group to{" "}
                <span className="font-serif italic font-normal text-[#2563EB] tracking-normal">
                  your campus.
                </span>
              </h2>

              <p className="mt-6 text-base sm:text-lg text-[#5C5F68] max-w-xl leading-[1.7]">
                Apply to become a volunteer Campus Lead, pitch the tech events you want to
                host at your college, and let us cover food costs for all attendees.
                Applications opening soon.
              </p>

              <div className="mt-9">
                <Link
                  href="/campus"
                  className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#14151A] px-7 text-sm font-medium text-[#FBF9F5] hover:bg-[#2563EB] transition-colors"
                >
                  <span>Explore Campus Program</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 divide-y divide-[#14151A]/10">
              {CAMPUS_FORMATS.map((item) => (
                <div key={item.index} className="py-5 first:pt-0 last:pb-0">
                  <div className="flex items-baseline gap-4">
                    <span className="text-xs font-medium text-[#2563EB]">
                      {item.index}
                    </span>
                    <div>
                      <h3 className="text-lg font-medium text-[#14151A]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#5C5F68] leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

type TeamCategory =
  | "All"
  | "Leadership"
  | "Engineering"
  | "Operations"
  | "Community";

interface TeamMember {
  id: string;
  index: string;
  name: string;
  role: string;
  category: Exclude<TeamCategory, "All">;
  tenure: string;
  affiliation: string;
  bio: string;
  focusAreas: string[];
  pfpUrl?: string;
  socials: {
    linkedin?: string;
    github?: string;
    x?: string;
  };
}

const CATEGORIES: TeamCategory[] = [
  "All",
  "Leadership",
  "Engineering",
  "Operations",
  "Community",
];

const TEAM_MEMBERS: TeamMember[] = [
  {
    id: "shashank-pandey",
    index: "01",
    name: "Shashank Pandey",
    role: "Founder & Regional Lead",
    category: "Leadership",
    tenure: "Nov 2026 – Present",
    affiliation: "Jalandhar Region",
    pfpUrl: "https://github.com/shashankpandey04.png",
    bio: "Leads chapter strategy, technical programming, and regional partnerships for IBM User Group Jalandhar. Focuses on full-stack systems, cloud infrastructure reliability, and practitioner-led developer communities.",
    focusAreas: ["Hybrid Cloud", "System Reliability", "Full-Stack"],
    socials: {
      linkedin: "https://www.linkedin.com/in/shashankpandey04/",
      github: "https://github.com/shashankpandey04",
    },
  },
];

export default function TeamSection() {
  const [activeCategory, setActiveCategory] = useState<TeamCategory>("All");
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const showFilters = TEAM_MEMBERS.length > 3;

  const filteredMembers =
    !showFilters || activeCategory === "All"
      ? TEAM_MEMBERS
      : TEAM_MEMBERS.filter((member) => member.category === activeCategory);

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <motion.section
      id="team"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 bg-[#FBF9F5] text-[#14151A] py-16 sm:py-20"
    >
      <div className="w-full px-6 sm:px-10 lg:px-16 xl:px-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#14151A]/10">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#2563EB]">
              People Behind the Chapter
            </p>
            <h2 className="mt-2.5 text-3xl sm:text-4xl xl:text-5xl font-medium tracking-[-0.03em] text-[#14151A] leading-tight">
              Leadership &amp;{" "}
              <span className="font-serif italic font-normal text-[#2563EB] tracking-normal">
                core team
              </span>
            </h2>
          </div>

          {showFilters ? (
            <div
              role="tablist"
              aria-label="Filter team by department"
              className="flex flex-wrap gap-2"
            >
              {CATEGORIES.map((category) => {
                const isSelected = activeCategory === category;
                return (
                  <button
                    key={category}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    onClick={() => setActiveCategory(category)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#14151A] text-[#FBF9F5]"
                        : "bg-white/75 text-[#5C5F68] hover:bg-white hover:text-[#14151A]"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-xs sm:text-sm text-[#6B6E77]">
              Jalandhar Region • Practitioner-Led Chapter
            </p>
          )}
        </div>

        <div className="divide-y divide-[#14151A]/10 border-b border-[#14151A]/10">
          {filteredMembers.map((member) => {
            const hasValidPfp = Boolean(
              member.pfpUrl && !failedImages[member.id]
            );

            return (
              <article
                key={member.id}
                className="py-7 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center"
              >
                <div className="lg:col-span-4 flex items-center gap-4 sm:gap-5">
                  <div className="relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-[#EDF3FF] via-[#F8F5F0] to-[#FCEEE5] flex items-center justify-center">
                    {hasValidPfp ? (
                      <img
                        src={member.pfpUrl}
                        alt={member.name}
                        referrerPolicy="no-referrer"
                        onError={() => markImageFailed(member.id)}
                        className="h-full w-full object-cover object-center"
                      />
                    ) : (
                      <span className="font-serif italic text-xl text-[#2563EB]">
                        {member.index}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-xl sm:text-2xl font-medium tracking-tight text-[#14151A]">
                      {member.name}
                    </h3>
                    <p className="mt-0.5 font-serif italic text-lg text-[#2563EB]">
                      {member.role}
                    </p>
                    <p className="mt-1 text-xs text-[#8D919B]">
                      {member.tenure} • {member.affiliation}
                    </p>
                  </div>
                </div>

                <p className="lg:col-span-5 text-sm text-[#5C5F68] leading-relaxed">
                  {member.bio}
                </p>

                <div className="lg:col-span-3 flex flex-col lg:items-end justify-between gap-3.5">
                  <div className="flex flex-wrap lg:justify-end gap-1.5">
                    {member.focusAreas.map((area) => (
                      <span
                        key={area}
                        className="rounded-full bg-white/85 px-3 py-1 text-xs font-medium text-[#14151A]"
                      >
                        {area}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                    {member.socials.linkedin && (
                      <a
                        href={member.socials.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#14151A] hover:text-[#2563EB] transition-colors"
                      >
                        <span>LinkedIn</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {member.socials.github && (
                      <a
                        href={member.socials.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#14151A] hover:text-[#2563EB] transition-colors"
                      >
                        <span>GitHub</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {member.socials.x && (
                      <a
                        href={member.socials.x}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#14151A] hover:text-[#2563EB] transition-colors"
                      >
                        <span>X</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
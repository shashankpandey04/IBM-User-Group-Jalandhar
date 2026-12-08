"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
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
  const [activeId, setActiveId] = useState<string>(TEAM_MEMBERS[0].id);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredMembers =
    activeCategory === "All"
      ? TEAM_MEMBERS
      : TEAM_MEMBERS.filter((member) => member.category === activeCategory);

  const activeMember =
    filteredMembers.find((member) => member.id === activeId) ??
    filteredMembers[0];

  const handleCategoryChange = (category: TeamCategory) => {
    setActiveCategory(category);
    const nextList =
      category === "All"
        ? TEAM_MEMBERS
        : TEAM_MEMBERS.filter((member) => member.category === category);
    if (nextList.length > 0 && !nextList.some((m) => m.id === activeId)) {
      setActiveId(nextList[0].id);
    }
  };

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  const hasValidPfp = Boolean(
    activeMember?.pfpUrl && !failedImages[activeMember.id]
  );

  return (
    <motion.section
      id="team"
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 bg-[#FBF9F5] text-[#14151A] py-28 sm:py-36"
    >
      <div className="w-full px-6 sm:px-10 lg:px-16 xl:px-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b border-[#14151A]/10">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#2563EB]">
              People Behind the Chapter
            </p>
            <h2 className="mt-4 text-3xl sm:text-5xl xl:text-6xl font-medium tracking-[-0.03em] text-[#14151A] leading-[1.08]">
              Leadership &amp;{" "}
              <span className="font-serif italic font-normal text-[#2563EB] tracking-normal">
                core team
              </span>
            </h2>
          </div>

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
                  onClick={() => handleCategoryChange(category)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition-all cursor-pointer ${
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
        </div>

        <div className="mt-8 lg:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-12 xl:gap-20 items-start">
          <div className="lg:col-span-7 divide-y divide-[#14151A]/10 border-b border-[#14151A]/10">
            {filteredMembers.map((member) => {
              const isActive = activeMember?.id === member.id;
              const memberHasPfp = Boolean(
                member.pfpUrl && !failedImages[member.id]
              );

              return (
                <div key={member.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveId(member.id)}
                    onFocus={() => setActiveId(member.id)}
                    onClick={() => setActiveId(member.id)}
                    className="group w-full py-6 sm:py-7 text-left flex items-center justify-between gap-6 cursor-pointer focus:outline-none"
                  >
                    <div className="flex items-baseline gap-5 sm:gap-9">
                      <span
                        className={`text-xs font-medium tracking-wider transition-colors duration-300 ${
                          isActive ? "text-[#2563EB]" : "text-[#9CA0AA]"
                        }`}
                      >
                        {member.index}
                      </span>

                      <div>
                        <h3
                          className={`text-2xl sm:text-3xl xl:text-[34px] tracking-tight transition-all duration-300 ${
                            isActive
                              ? "font-serif italic text-[#14151A] translate-x-1.5"
                              : "font-medium text-[#14151A]/60 group-hover:text-[#14151A]"
                          }`}
                        >
                          {member.name}
                        </h3>
                        <p className="mt-1 text-xs sm:text-sm text-[#6B6E77]">
                          {member.role}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span className="hidden sm:inline text-xs uppercase tracking-[0.14em] text-[#8D919B]">
                        {member.category}
                      </span>
                      <ArrowUpRight
                        className={`h-4 w-4 transition-all duration-300 ${
                          isActive
                            ? "text-[#2563EB] opacity-100 translate-x-0"
                            : "text-[#9CA0AA] opacity-0 -translate-x-1 group-hover:opacity-60 group-hover:translate-x-0"
                        }`}
                      />
                    </div>
                  </button>

                  {isActive && (
                    <div className="lg:hidden pb-8 pl-9 sm:pl-14 pr-2 space-y-5">
                      {memberHasPfp && (
                        <div className="relative overflow-hidden rounded-2xl aspect-[16/10] max-w-sm bg-[#EFECE6]">
                          <img
                            src={member.pfpUrl}
                            alt={member.name}
                            referrerPolicy="no-referrer"
                            onError={() => markImageFailed(member.id)}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}

                      <p className="text-sm text-[#5C5F68] leading-relaxed">
                        {member.bio}
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {member.focusAreas.map((area) => (
                          <span
                            key={area}
                            className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#14151A]"
                          >
                            {area}
                          </span>
                        ))}
                      </div>

                      <div className="flex flex-wrap gap-4 pt-1 text-xs font-medium">
                        {member.socials.linkedin && (
                          <a
                            href={member.socials.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#14151A] hover:text-[#2563EB]"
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
                            className="inline-flex items-center gap-1 text-[#14151A] hover:text-[#2563EB]"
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
                            className="inline-flex items-center gap-1 text-[#14151A] hover:text-[#2563EB]"
                          >
                            <span>X</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {activeMember && (
            <aside className="hidden lg:block lg:col-span-5 sticky top-28">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeMember.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="relative overflow-hidden rounded-[2rem] aspect-[4/3] bg-gradient-to-br from-[#EDF3FF] via-[#F8F5F0] to-[#FCEEE5] shadow-[0_28px_65px_-28px_rgba(20,21,26,0.14)] flex flex-col justify-between p-8">
                    {hasValidPfp ? (
                      <img
                        src={activeMember.pfpUrl}
                        alt={activeMember.name}
                        referrerPolicy="no-referrer"
                        onError={() => markImageFailed(activeMember.id)}
                        className="absolute inset-0 h-full w-full object-cover object-center"
                      />
                    ) : (
                      <>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -right-10 -bottom-10 h-56 w-56 rounded-full bg-white/60 blur-xl"
                        />

                        <div className="relative flex items-center justify-between text-xs text-[#6B6E77]">
                          <span>{activeMember.affiliation}</span>
                          <span>{activeMember.tenure}</span>
                        </div>

                        <p className="relative font-serif italic text-3xl xl:text-4xl text-[#14151A]/80 leading-tight">
                          {activeMember.role}
                        </p>
                      </>
                    )}
                  </div>

                  <div className="mt-7">
                    <div className="flex items-baseline justify-between gap-4">
                      <div>
                        <h3 className="text-2xl xl:text-3xl font-medium tracking-tight text-[#14151A]">
                          {activeMember.name}
                        </h3>
                        <p className="mt-0.5 font-serif italic text-xl text-[#2563EB]">
                          {activeMember.role}
                        </p>
                      </div>

                      <span className="text-xs text-[#8D919B] shrink-0">
                        {activeMember.tenure}
                      </span>
                    </div>

                    <p className="mt-4 text-sm xl:text-base text-[#5C5F68] leading-[1.75]">
                      {activeMember.bio}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {activeMember.focusAreas.map((area) => (
                        <span
                          key={area}
                          className="rounded-full bg-white/85 px-3.5 py-1 text-xs font-medium text-[#14151A]"
                        >
                          {area}
                        </span>
                      ))}
                    </div>

                    <div className="mt-7 pt-5 border-t border-[#14151A]/10 flex flex-wrap items-center gap-5">
                      {activeMember.socials.linkedin && (
                        <a
                          href={activeMember.socials.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14151A] hover:text-[#2563EB] transition-colors"
                        >
                          <span>LinkedIn</span>
                          <ArrowUpRight className="h-4 w-4" />
                        </a>
                      )}
                      {activeMember.socials.github && (
                        <a
                          href={activeMember.socials.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14151A] hover:text-[#2563EB] transition-colors"
                        >
                          <span>GitHub</span>
                          <ArrowUpRight className="h-4 w-4" />
                        </a>
                      )}
                      {activeMember.socials.x && (
                        <a
                          href={activeMember.socials.x}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14151A] hover:text-[#2563EB] transition-colors"
                        >
                          <span>X</span>
                          <ArrowUpRight className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </aside>
          )}
        </div>
      </div>
    </motion.section>
  );
}
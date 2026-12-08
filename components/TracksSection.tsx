"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  MotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUpRight, Plus } from "lucide-react";

const TRACKS = [
  {
    id: "ai-watsonx",
    index: "01",
    category: "AI & Data",
    title: "watsonx & Applied AI",
    description:
      "Hands-on exploration of IBM Granite foundation models, governed AI pipelines, evaluation workflows, and production RAG systems.",
    topics: ["watsonx.ai", "Granite LLMs", "RAG", "AI Governance"],
  },
  {
    id: "hybrid-cloud",
    index: "02",
    category: "Infrastructure",
    title: "Hybrid Cloud & OpenShift",
    description:
      "Container orchestration, GitOps workflows, cluster reliability, and running resilient workloads across on-prem and multi-cloud setups.",
    topics: ["Red Hat OpenShift", "Kubernetes", "GitOps", "Observability"],
  },
  {
    id: "quantum",
    index: "03",
    category: "Frontier Tech",
    title: "Quantum Computing & Qiskit",
    description:
      "Accessible deep dives into quantum circuits, algorithms, and running real experiments on IBM Quantum cloud runtimes.",
    topics: ["Qiskit SDK", "Quantum Circuits", "Algorithms"],
  },
  {
    id: "open-source",
    index: "04",
    category: "Engineering",
    title: "Open Source & Systems",
    description:
      "Backend performance, enterprise security, and contributing to IBM-backed open-source tooling alongside regional builders.",
    topics: ["LinuxONE", "Open Source", "Security", "System Design"],
  },
];

const BAND_SIZE = 0.225;

function TrackProgressBar({
  progress,
  index,
}: {
  progress: MotionValue<number>;
  index: number;
}) {
  const start = index * BAND_SIZE;
  const end = (index + 1) * BAND_SIZE;
  const scaleX = useTransform(progress, [start, end], [0, 1]);

  return (
    <motion.span
      style={{ scaleX, transformOrigin: "left center" }}
      className="pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#5B8EFF]"
    />
  );
}

export default function TracksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    mass: 0.3,
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const totalExitStart = TRACKS.length * BAND_SIZE;
    if (latest >= totalExitStart) {
      setActiveIndex(-1);
      return;
    }

    const nextIndex = Math.min(
      TRACKS.length - 1,
      Math.max(0, Math.floor(latest / BAND_SIZE))
    );
    setActiveIndex(nextIndex);
  });

  const handleTrackClick = (idx: number) => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const rect = sectionEl.getBoundingClientRect();
    const sectionTop = rect.top + window.scrollY;
    const scrollableDistance = sectionEl.offsetHeight - window.innerHeight;

    if (scrollableDistance <= 0) {
      setActiveIndex(idx);
      return;
    }

    const targetProgress = (idx + 0.45) * BAND_SIZE;
    const targetY = sectionTop + targetProgress * scrollableDistance;

    window.scrollTo({
      top: targetY,
      behavior: "smooth",
    });
  };

  return (
    <section
      ref={sectionRef}
      id="tracks"
      className="relative z-10 -mt-[20vh] h-[320vh] bg-black text-[#FBF9F5] rounded-t-[2.5rem] rounded-b-[2.5rem]"
    >
      <div className="sticky top-20 min-h-[calc(100vh-5rem)] flex flex-col justify-center w-full px-6 sm:px-10 lg:px-16 xl:px-24 py-12 sm:py-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 sm:pb-10 border-b border-white/12">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#5B8EFF]">
              What We Explore
            </p>
            <h2 className="mt-3 text-3xl sm:text-5xl xl:text-6xl font-medium tracking-[-0.03em] text-[#FBF9F5] leading-[1.08]">
              Four core{" "}
              <span className="font-serif italic font-normal text-[#5B8EFF] tracking-normal">
                technical tracks
              </span>
            </h2>
          </div>

          <div className="flex items-end justify-between lg:justify-end gap-8">
            <p className="text-sm sm:text-base text-[#9A9EA8] max-w-md leading-relaxed">
              Our sessions move from first principles to working systems—focused
              on practical engineering rather than slide decks.
            </p>

            <span className="hidden sm:inline-block font-serif italic text-2xl text-white/50 shrink-0 tabular-nums">
              {activeIndex >= 0
                ? String(activeIndex + 1).padStart(2, "0")
                : "04"}{" "}
              / {String(TRACKS.length).padStart(2, "0")}
            </span>
          </div>
        </div>

        <div className="divide-y divide-white/12 border-b border-white/12">
          {TRACKS.map((track, idx) => {
            const isOpen = activeIndex === idx;

            return (
              <div key={track.id} className="relative">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => handleTrackClick(idx)}
                  className="group w-full py-5 sm:py-7 text-left flex items-center justify-between gap-6 cursor-pointer focus:outline-none"
                >
                  <div className="flex items-baseline gap-5 sm:gap-10">
                    <span
                      className={`text-xs sm:text-sm font-medium tracking-wider transition-colors duration-300 ${
                        isOpen ? "text-[#5B8EFF]" : "text-white/35"
                      }`}
                    >
                      {track.index}
                    </span>

                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-5">
                      <h3
                        className={`text-2xl sm:text-4xl xl:text-[42px] tracking-tight transition-all duration-300 ${
                          isOpen
                            ? "font-serif italic text-[#FBF9F5] translate-x-1"
                            : "font-medium text-white/50 group-hover:text-white/85"
                        }`}
                      >
                        {track.title}
                      </h3>

                      <span className="text-xs uppercase tracking-[0.16em] text-white/40">
                        {track.category}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                      isOpen
                        ? "border-[#5B8EFF] bg-[#5B8EFF] text-black rotate-45"
                        : "border-white/15 bg-transparent text-white/60 group-hover:border-white/40 group-hover:text-white"
                    }`}
                  >
                    <Plus className="h-4 w-4" />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{
                        height: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
                        opacity: { duration: 0.25, ease: "easeOut" },
                      }}
                      className="overflow-hidden"
                    >
                      <div className="pb-7 sm:pb-9 pl-9 sm:pl-16 pr-2 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
                        <p className="lg:col-span-7 text-base sm:text-lg text-[#B5B9C4] leading-relaxed max-w-2xl">
                          {track.description}
                        </p>

                        <div className="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-2">
                          {track.topics.map((topic) => (
                            <span
                              key={topic}
                              className="rounded-full border border-white/12 bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-[#FBF9F5]"
                            >
                              {topic}
                            </span>
                          ))}

                          <a
                            href="#team"
                            className="ml-1 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-[#5B8EFF] hover:text-white transition-colors"
                          >
                            <span>Track leads</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {isOpen && (
                  <TrackProgressBar progress={smoothProgress} index={idx} />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
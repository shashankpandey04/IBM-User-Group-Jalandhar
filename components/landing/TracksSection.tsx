"use client";

import { useState } from "react";
import {
  Brain,
  CloudCheck,
  Atom,
  TerminalWindow,
  Plus,
  Minus,
} from "@phosphor-icons/react";
import AnimatedContent from "@/components/AnimatedContent";

interface Track {
  id: string;
  index: string;
  title: string;
  category: string;
  description: string;
  tags: string[];
  accentText: string;
  accentBg: string;
  borderAccent: string;
  icon: React.ReactNode;
}

const TRACKS: Track[] = [
  {
    id: "ai",
    index: "01",
    title: "watsonx & Applied AI",
    category: "AI & Data",
    description:
      "Hands-on exploration of IBM Granite foundation models, governed AI pipelines, evaluation workflows, and production RAG systems.",
    tags: ["watsonx.ai", "Granite LLMs", "RAG", "AI Governance"],
    accentText: "text-track-ai",
    accentBg: "bg-track-ai-soft",
    borderAccent: "border-l-track-ai",
    icon: <Brain size={22} weight="duotone" />,
  },
  {
    id: "cloud",
    index: "02",
    title: "Hybrid Cloud & OpenShift",
    category: "Infrastructure",
    description:
      "Container orchestration, Kubernetes operators, multi-cloud reliability, GitOps pipelines, and scaling stateful workloads cleanly.",
    tags: ["OpenShift", "Kubernetes", "Containers", "GitOps"],
    accentText: "text-track-cloud",
    accentBg: "bg-track-cloud-soft",
    borderAccent: "border-l-track-cloud",
    icon: <CloudCheck size={22} weight="duotone" />,
  },
  {
    id: "quantum",
    index: "03",
    title: "Quantum Computing & Qiskit",
    category: "Frontier Tech",
    description:
      "Practical introduction to qubits, quantum circuits, variational algorithms, and running real simulations with Qiskit.",
    tags: ["Qiskit", "Quantum Circuits", "Simulators", "Algorithms"],
    accentText: "text-track-quantum",
    accentBg: "bg-track-quantum-soft",
    borderAccent: "border-l-track-quantum",
    icon: <Atom size={22} weight="duotone" />,
  },
  {
    id: "oss",
    index: "04",
    title: "Open Source & Systems",
    category: "Engineering",
    description:
      "First-principles engineering across Linux internals, distributed systems, backend reliability, and contributing to open source.",
    tags: ["Linux", "Distributed Systems", "APIs", "Open Source"],
    accentText: "text-track-oss",
    accentBg: "bg-track-oss-soft",
    borderAccent: "border-l-track-oss",
    icon: <TerminalWindow size={22} weight="duotone" />,
  },
];

export default function TracksSection() {
  const [activeId, setActiveId] = useState<string>("ai");

  return (
    <section
      id="tracks"
      className="border-b border-border-hairline bg-canvas py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        {/* Section Header */}
        <AnimatedContent distance={24} direction="vertical" duration={0.6}>
          <div className="flex flex-col justify-between gap-6 pb-12 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="meta-label text-cobalt">What We Explore</span>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Four core technical tracks
              </h2>
              <p className="mt-3 text-base leading-relaxed text-ink-muted">
                Our sessions move from first principles to working systems —
                focused on practical engineering rather than slide decks.
              </p>
            </div>
            <div className="meta-label text-ink-subtle">
              {TRACKS.find((t) => t.id === activeId)?.index ?? "01"} / 04
            </div>
          </div>
        </AnimatedContent>

        {/* Interactive Hairline Track Rows */}
        <div className="divide-y divide-border-hairline border-y border-border-hairline">
          {TRACKS.map((track) => {
            const isOpen = activeId === track.id;

            return (
              <div
                key={track.id}
                className={`transition-colors duration-200 ${
                  isOpen
                    ? `border-l-4 ${track.borderAccent} bg-surface`
                    : "border-l-4 border-l-transparent hover:bg-mist/50"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveId(track.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-6 text-left md:px-8"
                >
                  <div className="flex items-center gap-5 md:gap-8">
                    <span className="meta-label text-ink-subtle">
                      {track.index}
                    </span>

                    <div
                      className={`hidden h-10 w-10 items-center justify-center rounded-xl sm:flex ${
                        isOpen
                          ? `${track.accentBg} ${track.accentText}`
                          : "bg-mist text-ink-muted"
                      }`}
                    >
                      {track.icon}
                    </div>

                    <div>
                      <h3 className="font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                        {track.title}
                      </h3>
                      <span className="mt-0.5 block text-xs font-medium text-ink-muted">
                        {track.category}
                      </span>
                    </div>
                  </div>

                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border-hairline transition-colors ${
                      isOpen
                        ? "bg-ink text-white border-ink"
                        : "bg-surface text-ink-muted"
                    }`}
                  >
                    {isOpen ? (
                      <Minus size={14} weight="bold" />
                    ) : (
                      <Plus size={14} weight="bold" />
                    )}
                  </div>
                </button>

                {/* Expandable Details */}
                <div
                  className={`grid transition-all duration-300 ease-in-out ${
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-5 pb-7 pt-1 sm:pl-25 md:px-8 md:pl-30">
                      <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
                        {track.description}
                      </p>

                      <div className="mt-5 flex flex-wrap items-center gap-2">
                        {track.tags.map((tag) => (
                          <span
                            key={tag}
                            className={`rounded-md px-2.5 py-1 text-xs font-medium ${track.accentBg} ${track.accentText}`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
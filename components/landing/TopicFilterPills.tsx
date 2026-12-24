"use client";

import {
  Atom,
  Brain,
  CloudCheck,
  Sparkle,
  TerminalWindow,
} from "@phosphor-icons/react";
import type { TrackId } from "@/lib/types";

export type TopicFilter = "all" | TrackId;

const PILLS: {
  id: TopicFilter;
  label: string;
  activeClass: string;
  icon: typeof Sparkle;
}[] = [
  {
    id: "all",
    label: "All hangouts",
    activeClass: "bg-[#FFD866] text-[#2B2308] border-[#1A1918]",
    icon: Sparkle,
  },
  {
    id: "ai",
    label: "AI & watsonx",
    activeClass: "bg-[#E8E0FF] text-[#382273] border-[#1A1918]",
    icon: Brain,
  },
  {
    id: "cloud",
    label: "Cloud & OpenShift",
    activeClass: "bg-[#DCEEFF] text-[#143B66] border-[#1A1918]",
    icon: CloudCheck,
  },
  {
    id: "quantum",
    label: "Quantum & Qiskit",
    activeClass: "bg-[#D7F0E0] text-[#19472B] border-[#1A1918]",
    icon: Atom,
  },
  {
    id: "oss",
    label: "Open Source",
    activeClass: "bg-[#FFF0EC] text-[#F05A3E] border-[#1A1918]",
    icon: TerminalWindow,
  },
];

export default function TopicFilterPills({
  activeTopic,
  onSelect,
}: {
  activeTopic: TopicFilter;
  onSelect: (topic: TopicFilter) => void;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-6 sm:px-6">
      <div className="flex items-center gap-2.5 overflow-x-auto py-1 no-scrollbar">
        {PILLS.map((pill) => {
          const Icon = pill.icon;
          const isActive = activeTopic === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => onSelect(pill.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border-[1.5px] px-4 py-2 text-xs font-bold transition-all ${
                isActive
                  ? `${pill.activeClass} shadow-[2px_2px_0px_#1A1918]`
                  : "border-[#E5DFD5] bg-white text-[#625D55] hover:border-[#1A1918] hover:text-[#1A1918]"
              }`}
            >
              <Icon size={15} weight="duotone" />
              {pill.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

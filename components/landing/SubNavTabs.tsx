"use client";

import { useState } from "react";

const TABS = [
  { id: "about", label: "About" },
  { id: "events", label: "Events" },
  { id: "tracks", label: "Tracks" },
  { id: "organizers", label: "The Folks" },
  { id: "campus", label: "Campus Chapters" },
] as const;

export default function SubNavTabs() {
  const [active, setActive] = useState<string>("about");

  return (
    <div className="sticky top-16 z-30 border-y border-[#E8E3D9] bg-[#FAF8F5]/90 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <nav
          aria-label="Group sections"
          className="flex items-center gap-2 overflow-x-auto py-2.5 no-scrollbar"
        >
          {TABS.map((tab) => {
            const isActive = active === tab.id;
            return (
              <a
                key={tab.id}
                href={`#${tab.id}`}
                onClick={() => setActive(tab.id)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                  isActive
                    ? "bg-[#F05A3E] text-white shadow-xs"
                    : "text-[#5E5A54] hover:bg-white hover:text-[#1A1918]"
                }`}
              >
                {tab.label}
              </a>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

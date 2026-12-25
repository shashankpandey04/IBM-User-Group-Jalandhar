"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  CalendarBlank,
  ClipboardText,
  FileText,
  Gauge,
  Gear,
  List,
  MicrophoneStage,
  Receipt,
  Sliders,
  SquaresFour,
  Users,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import type { UserRole } from "@/lib/types";

interface NavSection {
  title: string;
  items: {
    href: string;
    label: string;
    icon: typeof Gauge;
    adminOnly: boolean;
    exact?: boolean;
  }[];
}

const SECTIONS: NavSection[] = [
  {
    title: "Console",
    items: [
      {
        href: "/admin",
        label: "Overview",
        icon: Gauge,
        adminOnly: false,
        exact: true,
      },
    ],
  },
  {
    title: "Review & Programs",
    items: [
      {
        href: "/admin/applications",
        label: "Applications",
        icon: ClipboardText,
        adminOnly: false,
      },
      {
        href: "/admin/forms",
        label: "Application Creator",
        icon: Sliders,
        adminOnly: true,
      },
      {
        href: "/admin/events",
        label: "Events",
        icon: CalendarBlank,
        adminOnly: false,
      },
      {
        href: "/admin/speakers",
        label: "Speakers",
        icon: MicrophoneStage,
        adminOnly: false,
      },
    ],
  },
  {
    title: "Community & Ops",
    items: [
      {
        href: "/admin/leadership",
        label: "Leadership & Groups",
        icon: UsersThree,
        adminOnly: true,
      },
      {
        href: "/admin/offers",
        label: "Offer Letters",
        icon: FileText,
        adminOnly: true,
      },
      {
        href: "/admin/users",
        label: "Users",
        icon: Users,
        adminOnly: true,
      },
      {
        href: "/admin/vendors",
        label: "Vendors & Bills",
        icon: Receipt,
        adminOnly: true,
      },
      {
        href: "/admin/settings",
        label: "Site Settings",
        icon: Gear,
        adminOnly: true,
      },
    ],
  },
];

export default function AdminNav({
  role,
  fullName,
}: {
  role: UserRole;
  fullName: string;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navContent = (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="space-y-6">
        <div className="rounded-2xl border-[1.5px] border-[#1A1918] bg-[#FFD866] p-3.5 shadow-[2px_2px_0px_#1A1918]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#2B2308]">
            {role === "admin" ? "Admin Console" : "Track Lead Console"}
          </span>
          <p className="mt-1 truncate font-display text-sm font-extrabold text-[#1A1918]">
            {fullName}
          </p>
        </div>

        {SECTIONS.map((sec) => {
          const visibleItems = sec.items.filter(
            (i) => !i.adminOnly || role === "admin"
          );
          if (visibleItems.length === 0) return null;

          return (
            <div key={sec.title}>
              <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
                {sec.title}
              </span>
              <nav className="mt-2 space-y-1">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active = item.exact
                    ? pathname === item.href
                    : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2.5 rounded-full px-3.5 py-2 text-xs font-bold transition-all ${
                        active
                          ? "border-[1.5px] border-[#1A1918] bg-[#F05A3E] text-white shadow-[2px_2px_0px_#1A1918]"
                          : "text-[#5E5A54] hover:bg-[#FAF8F5] hover:text-[#1A1918]"
                      }`}
                    >
                      <Icon size={16} weight="duotone" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          );
        })}
      </div>

      <div className="space-y-1.5 border-t border-[#E8E3D9] pt-4">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold text-[#5E5A54] hover:bg-[#FAF8F5] hover:text-[#1A1918]"
        >
          <SquaresFour size={15} weight="duotone" className="text-[#F05A3E]" />
          Member Portal
        </Link>
        <Link
          href="/"
          className="flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold text-[#5E5A54] hover:bg-[#FAF8F5] hover:text-[#1A1918]"
        >
          <ArrowLeft size={15} weight="bold" />
          Public Website
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Console Bar */}
      <div className="flex items-center justify-between border-b border-[#E8E3D9] bg-white px-4 py-3 lg:hidden">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#F05A3E]">
          {role === "admin" ? "Admin Console" : "Track Lead Console"}
        </span>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#FAF8F5] px-3 py-1.5 text-xs font-bold text-[#1A1918]"
        >
          {mobileOpen ? <X size={14} /> : <List size={14} />}
          Menu
        </button>
      </div>

      {mobileOpen && (
        <div className="border-b border-[#E8E3D9] bg-white p-4 lg:hidden">
          {navContent}
        </div>
      )}

      {/* Desktop Fixed-Width Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E8E3D9] bg-white p-5 lg:block">
        {navContent}
      </aside>
    </>
  );
}

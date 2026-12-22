"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarBlank,
  ClipboardText,
  Gear,
  MicrophoneStage,
  Receipt,
  Sliders,
  Users,
  UsersThree,
} from "@phosphor-icons/react";
import type { UserRole } from "@/lib/types";

export default function AdminNav({ role }: { role: UserRole }) {
  const pathname = usePathname();

  const links = [
    {
      href: "/admin/applications",
      label: "Applications",
      icon: ClipboardText,
      adminOnly: false,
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
    {
      href: "/admin/forms",
      label: "Forms",
      icon: Sliders,
      adminOnly: true,
    },
    {
      href: "/admin/leadership",
      label: "Leadership & Groups",
      icon: UsersThree,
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
      label: "Settings",
      icon: Gear,
      adminOnly: true,
    },
  ].filter((item) => !item.adminOnly || role === "admin");

  return (
    <aside className="w-full shrink-0 lg:w-56">
      <div className="rounded-2xl border border-border-hairline bg-surface p-3">
        <div className="px-3 py-2">
          <span className="meta-label text-[10px] text-cobalt">
            {role === "admin" ? "Admin Console" : "Track Lead Console"}
          </span>
        </div>

        <nav className="mt-1 flex flex-row flex-wrap gap-1 lg:flex-col">
          {links.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                  active
                    ? "bg-cobalt text-white"
                    : "text-ink-muted hover:bg-canvas hover:text-ink"
                }`}
              >
                <Icon size={16} weight="duotone" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}

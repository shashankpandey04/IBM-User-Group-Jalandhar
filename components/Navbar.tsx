import { Suspense } from "react";
import Link from "next/link";
import UserNav from "@/components/UserNav";
import {
  DesktopNavLinks,
  MobileNavDrawer,
} from "@/components/MobileNavDrawer";
import { getCurrentUserWithProfile } from "@/lib/auth";

const NAV_LINKS = [
  { href: "/#tracks", label: "Tracks" },
  { href: "/events", label: "Events" },
  { href: "/speakers", label: "Speakers" },
  { href: "/track-leads", label: "Track Leads" },
  { href: "/campus", label: "Campus" },
  { href: "/apply", label: "Apply" },
];

async function MobileNavWrapper() {
  const session = await getCurrentUserWithProfile();
  const role = session?.profile.role;
  const isStaff = role === "admin" || role === "track_lead";

  return (
    <MobileNavDrawer
      links={NAV_LINKS}
      isSignedIn={Boolean(session)}
      isStaff={isStaff}
    />
  );
}

export default function Navbar() {
  return (
    <header className="glass-nav sticky top-0 z-50 w-full">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#F05A3E] transition-transform group-hover:scale-125" />
          <div className="flex items-baseline gap-2">
            <span className="font-display text-sm font-extrabold tracking-tight text-[#1A1918] sm:text-base">
              IBM User Group
            </span>
            <span className="hidden rounded-full border border-[#1A1918] bg-[#FFD866] px-2.5 py-0.5 text-[10px] font-bold text-[#2B2308] sm:inline">
              Jalandhar
            </span>
          </div>
        </Link>

        <Suspense
          fallback={
            <nav className="hidden items-center gap-1 lg:flex">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-full px-3.5 py-1.5 text-sm font-medium text-ink-muted"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          }
        >
          <DesktopNavLinks links={NAV_LINKS} />
        </Suspense>

        <div className="flex items-center gap-2 sm:gap-3">
          <Suspense
            fallback={
              <span className="inline-flex h-8 w-20 animate-pulse rounded-full bg-mist" />
            }
          >
            <UserNav />
          </Suspense>

          <Suspense
            fallback={
              <span className="inline-flex h-9 w-9 rounded-full border border-border-hairline bg-surface lg:hidden" />
            }
          >
            <MobileNavWrapper />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

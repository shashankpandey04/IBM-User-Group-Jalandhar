import { Suspense } from "react";
import Link from "next/link";
import UserNav from "@/components/UserNav";
import MobileNavDrawer from "@/components/MobileNavDrawer";

const NAV_LINKS = [
  { href: "/#tracks", label: "Focus Areas" },
  { href: "/events", label: "Events" },
  { href: "/speakers", label: "Speakers" },
  { href: "/track-leads", label: "Track Leads" },
  { href: "/campus", label: "Campus" },
  { href: "/apply", label: "Apply" },
];

export default function Navbar() {
  return (
    <header className="glass-nav sticky top-0 z-50 w-full">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 md:px-10">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-cobalt transition-transform group-hover:scale-125" />
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-base font-bold tracking-tight text-ink">
              IBM User Group
            </span>
            <span className="meta-label text-ink-muted">Jalandhar</span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-ink-muted transition-colors hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Suspense
            fallback={
              <span className="inline-flex h-9 w-24 animate-pulse rounded-full bg-mist" />
            }
          >
            <UserNav />
          </Suspense>

          <MobileNavDrawer links={NAV_LINKS} />
        </div>
      </div>
    </header>
  );
}

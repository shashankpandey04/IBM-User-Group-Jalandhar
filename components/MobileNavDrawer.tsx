"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  List,
  Ticket,
  X,
} from "@phosphor-icons/react";

interface NavLink {
  href: string;
  label: string;
}

export function DesktopNavLinks({ links }: { links: NavLink[] }) {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center gap-1 lg:flex">
      {links.map((item) => {
        const isHash = item.href.startsWith("/#");
        const active = !isHash && pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
              active
                ? "bg-cobalt-soft text-cobalt"
                : "text-ink-muted hover:bg-mist hover:text-ink"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileNavDrawer({
  links,
  isSignedIn,
  isStaff,
}: {
  links: NavLink[];
  isSignedIn: boolean;
  isStaff: boolean;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-hairline bg-surface text-ink transition-colors hover:border-cobalt"
      >
        {open ? <X size={18} weight="bold" /> : <List size={18} weight="bold" />}
      </button>

      {open && (
        <>
          {/* Backdrop */}
          <div
            onClick={() => setOpen(false)}
            className="fixed inset-x-0 top-16 bottom-0 z-40 bg-ink/20 backdrop-blur-xs"
          />

          {/* Slide-down Drawer */}
          <div className="fixed inset-x-0 top-16 z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-border-hairline bg-canvas px-5 py-5">
            <nav className="space-y-1">
              {links.map((item) => {
                const isHash = item.href.startsWith("/#");
                const active = !isHash && pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                      active
                        ? "bg-cobalt-soft text-cobalt"
                        : "text-ink hover:bg-surface"
                    }`}
                  >
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-4 space-y-2 border-t border-border-hairline pt-4">
              {isSignedIn ? (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/dashboard"
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-center rounded-xl border border-border-hairline bg-surface px-4 py-2.5 text-xs font-semibold text-ink"
                  >
                    Member Portal
                  </Link>
                  {isStaff && (
                    <Link
                      href="/admin"
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-center rounded-xl bg-cobalt px-4 py-2.5 text-xs font-semibold text-white"
                    >
                      Admin Console
                    </Link>
                  )}
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="flex w-full items-center justify-center rounded-xl bg-cobalt px-4 py-3 text-sm font-medium text-white"
                >
                  Sign in to Portal
                </Link>
              )}

              <a
                href="https://cuebase.netlify.app"
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-between rounded-xl border border-border-hairline bg-surface px-4 py-2.5 text-xs font-medium text-ink-muted"
              >
                <span className="inline-flex items-center gap-2">
                  <Ticket size={14} weight="duotone" className="text-cobalt" />
                  Event Partner: Cuebase Events
                </span>
                <ArrowUpRight size={13} weight="bold" />
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

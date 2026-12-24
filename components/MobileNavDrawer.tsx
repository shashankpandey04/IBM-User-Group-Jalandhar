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
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition-all ${
              active
                ? "border-[1.5px] border-[#1A1918] bg-[#FFF0EC] text-[#F05A3E] shadow-[2px_2px_0px_#1A1918]"
                : "text-[#5E5A54] hover:bg-white hover:text-[#1A1918]"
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
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border-[1.5px] border-[#1A1918]/20 bg-white text-[#1A1918] transition-colors hover:border-[#1A1918]"
      >
        {open ? <X size={18} weight="bold" /> : <List size={18} weight="bold" />}
      </button>

      {open && (
        <>
          {/* Backdrop */}
          <div
            onClick={() => setOpen(false)}
            className="fixed inset-x-0 top-16 bottom-0 z-40 bg-[#1A1918]/25 backdrop-blur-xs"
          />

          {/* Slide-down Drawer */}
          <div className="fixed inset-x-0 top-16 z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b-[1.5px] border-[#1A1918] bg-[#FAF8F5] px-5 py-5">
            <nav className="space-y-1.5">
              {links.map((item) => {
                const isHash = item.href.startsWith("/#");
                const active = !isHash && pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center justify-between rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${
                      active
                        ? "border-[1.5px] border-[#1A1918] bg-[#FFF0EC] text-[#F05A3E]"
                        : "text-[#1A1918] hover:bg-white"
                    }`}
                  >
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-4 space-y-2 border-t border-[#E8E3D9] pt-4">
              {isSignedIn ? (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/dashboard"
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-center rounded-full border-[1.5px] border-[#1A1918] bg-white px-4 py-2.5 text-xs font-bold text-[#1A1918]"
                  >
                    Member Portal
                  </Link>
                  {isStaff && (
                    <Link
                      href="/admin"
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-center rounded-full border-[1.5px] border-[#1A1918] bg-[#FFD866] px-4 py-2.5 text-xs font-bold text-[#2B2308]"
                    >
                      Admin Console
                    </Link>
                  )}
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="flex w-full items-center justify-center rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-4 py-3 text-sm font-bold text-white shadow-[3px_3px_0px_#1A1918]"
                >
                  Sign in to Portal
                </Link>
              )}

              <a
                href="https://cuebase.netlify.app"
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-between rounded-full border border-[#E5DFD5] bg-white px-4 py-2.5 text-xs font-semibold text-[#5E5A54]"
              >
                <span className="inline-flex items-center gap-2">
                  <Ticket size={14} weight="duotone" className="text-[#F05A3E]" />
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

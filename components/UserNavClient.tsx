"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  SignIn,
  SignOut,
  SquaresFour,
} from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import type { UserRole } from "@/lib/types";

interface UserNavClientProps {
  user: {
    fullName: string;
    avatarUrl: string | null;
    role: UserRole;
  } | null;
}

export default function UserNavClient({ user }: UserNavClientProps) {
  const router = useRouter();

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.refresh();
  };

  if (!user) {
    return (
      <Link
        href="/login"
        className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-3.5 py-1.5 text-xs font-bold text-white shadow-[2px_2px_0px_#1A1918] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#D9482D] hover:shadow-[3px_3px_0px_#1A1918] sm:px-4 sm:text-sm"
      >
        <SignIn size={15} weight="bold" />
        <span>Sign in</span>
      </Link>
    );
  }

  const isStaff = user.role === "admin" || user.role === "track_lead";

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#1A1918] transition-all hover:border-[#1A1918] hover:shadow-[2px_2px_0px_#1A1918]"
      >
        <SquaresFour size={14} weight="duotone" className="text-[#F05A3E]" />
        <span className="hidden sm:inline">Portal</span>
      </Link>

      {isStaff && (
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#FFD866] px-3 py-1.5 text-xs font-bold text-[#2B2308] shadow-[2px_2px_0px_#1A1918] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5"
        >
          <ShieldCheck size={14} weight="duotone" />
          <span className="hidden sm:inline">Console</span>
        </Link>
      )}

      <button
        type="button"
        onClick={handleSignOut}
        title={`Sign out (${user.fullName})`}
        className="inline-flex h-8 w-8 items-center justify-center rounded-full border-[1.5px] border-[#1A1918]/20 bg-white text-[#5E5A54] transition-all hover:border-[#1A1918] hover:text-[#1A1918]"
      >
        <SignOut size={14} weight="bold" />
      </button>
    </div>
  );
}

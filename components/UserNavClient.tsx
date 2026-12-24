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
        className="inline-flex items-center gap-1.5 rounded-full bg-cobalt px-3.5 py-2 text-xs font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-cobalt-hover sm:px-4 sm:text-sm"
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
        className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-cobalt/40 hover:text-cobalt"
      >
        <SquaresFour size={14} weight="duotone" className="text-cobalt" />
        <span className="hidden sm:inline">Portal</span>
      </Link>

      {isStaff && (
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 rounded-full border border-cobalt/30 bg-cobalt-soft px-3 py-1.5 text-xs font-medium text-cobalt transition-colors hover:bg-cobalt hover:text-white"
        >
          <ShieldCheck size={14} weight="duotone" />
          <span className="hidden sm:inline">Console</span>
        </Link>
      )}

      <button
        type="button"
        onClick={handleSignOut}
        title={`Sign out (${user.fullName})`}
        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border-hairline bg-surface text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
      >
        <SignOut size={14} weight="bold" />
      </button>
    </div>
  );
}

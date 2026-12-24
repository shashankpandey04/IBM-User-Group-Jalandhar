"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  EnvelopeSimple,
  Fingerprint,
  Key,
  ShieldCheck,
  UserPlus,
} from "@phosphor-icons/react";
import BlurText from "@/components/BlurText";
import { createClient } from "@/lib/supabase/client";
import { syncProfileAction } from "@/app/login/actions";

type AuthMode = "signin" | "signup";

const PORTAL_HIGHLIGHTS = [
  {
    index: "01",
    title: "Proposals & Pitches",
    description:
      "Submit Call for Speakers (CFP) talks, volunteer applications, or campus event pitches.",
  },
  {
    index: "02",
    title: "Live Review Tracking",
    description:
      "Follow submission status updates and organiser feedback directly in your portal.",
  },
  {
    index: "03",
    title: "WebAuthn Passkeys",
    description:
      "Register Face ID, Touch ID, Windows Hello, or a security key for one-tap sign-in.",
  },
];

function LoginContent() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/dashboard";
  const safeNext = next.startsWith("/") ? next : "/dashboard";
  const errorParam = searchParams.get("error");

  const [mode, setMode] = useState<AuthMode>("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [passkeyLoading, setPasskeyLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    errorParam ? "Sign-in could not be completed. Please try again." : null
  );

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setNotice(null);

    try {
      const supabase = createClient();

      if (mode === "signin") {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          setErrorMsg(error.message);
          setLoading(false);
          return;
        }

        if (data.session) {
          const syncRes = await syncProfileAction();
          if (!syncRes.ok) {
            setErrorMsg(syncRes.error || "Could not sync user profile.");
            setLoading(false);
            return;
          }
          window.location.assign(safeNext);
          return;
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
            },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
          },
        });

        if (error) {
          setErrorMsg(error.message);
          setLoading(false);
          return;
        }

        if (data.session) {
          const syncRes = await syncProfileAction();
          if (!syncRes.ok) {
            setErrorMsg(syncRes.error || "Could not sync user profile.");
            setLoading(false);
            return;
          }
          window.location.assign(safeNext);
          return;
        }

        setNotice(
          "Account created! Check your email inbox to confirm your address, then sign in."
        );
        setMode("signin");
        setPassword("");
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Authentication failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePasskeySignIn = async () => {
    setPasskeyLoading(true);
    setErrorMsg(null);
    setNotice(null);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPasskey();

      if (error) {
        setErrorMsg(error.message);
        setPasskeyLoading(false);
        return;
      }

      if (data.session) {
        const syncRes = await syncProfileAction();
        if (!syncRes.ok) {
          setErrorMsg(syncRes.error || "Could not sync user profile.");
          setPasskeyLoading(false);
          return;
        }
        window.location.assign(safeNext);
        return;
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Passkey sign-in failed."
      );
    } finally {
      setPasskeyLoading(false);
    }
  };

  return (
    <section className="bg-[#FAF8F5]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-20">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD5] bg-white px-4 py-1.5 text-xs font-bold text-[#1A1918] transition-colors hover:border-[#1A1918]"
        >
          <ArrowLeft size={14} weight="bold" />
          Back to home
        </Link>

        <div className="mt-8 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#1A1918] bg-[#FFD866] px-3.5 py-1 text-xs font-bold text-[#2B2308] -rotate-1 shadow-[2px_2px_0px_#1A1918]">
              Member &amp; Organiser Portal
            </div>

            <h1 className="mt-5 font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-[#1A1918] sm:text-5xl">
              Your builder workspace for Jalandhar&apos;s chapter.
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#5E5A54] sm:text-base">
              Sign in to pitch talks, apply for campus chapters, and manage
              passwordless Passkeys. Event ticketing &amp; check-ins stay on
              Cuebase Events.
            </p>

            {/* 3-Column Sticker Strip */}
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {PORTAL_HIGHLIGHTS.map((item) => (
                <div
                  key={item.index}
                  className="rounded-2xl border-[1.5px] border-[#E5DFD5] bg-white p-5"
                >
                  <span className="inline-flex rounded-full bg-[#FFF0EC] px-2.5 py-0.5 text-xs font-bold text-[#F05A3E]">
                    {item.index}
                  </span>
                  <h2 className="mt-3 font-display text-base font-bold text-[#1A1918]">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5E5A54]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Auth Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border-[1.5px] border-[#1A1918] bg-white p-6 shadow-[5px_5px_0px_#1A1918] sm:p-8">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-extrabold tracking-tight text-[#1A1918]">
                  {mode === "signin" ? "Sign in" : "Create account"}
                </h2>
                <span className="rounded-full bg-[#FAF8F5] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#8B857C]">
                  PB / IN
                </span>
              </div>

              {/* Mode Switcher */}
              <div className="mt-5 grid grid-cols-2 gap-1 rounded-full border border-[#E5DFD5] bg-[#FAF8F5] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode("signin");
                    setErrorMsg(null);
                  }}
                  className={`rounded-full py-1.5 text-xs font-bold transition-colors ${
                    mode === "signin"
                      ? "bg-[#1A1918] text-white"
                      : "text-[#5E5A54] hover:text-[#1A1918]"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("signup");
                    setErrorMsg(null);
                  }}
                  className={`rounded-full py-1.5 text-xs font-bold transition-colors ${
                    mode === "signup"
                      ? "bg-[#1A1918] text-white"
                      : "text-[#5E5A54] hover:text-[#1A1918]"
                  }`}
                >
                  Create Account
                </button>
              </div>

              {errorMsg && (
                <div className="mt-5 rounded-2xl border border-[#da1e28]/30 bg-[#fff1f1] px-4 py-3 text-xs font-semibold text-[#da1e28]">
                  {errorMsg}
                </div>
              )}

              {notice && (
                <div className="mt-5 rounded-2xl border border-[#19472B]/30 bg-[#D7F0E0] px-4 py-3 text-xs font-semibold text-[#19472B]">
                  {notice}
                </div>
              )}

              <form onSubmit={handleEmailAuth} className="mt-6 space-y-4">
                {mode === "signup" && (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5E5A54]">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Aarav Sharma"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1A1918] placeholder:text-[#8B857C] focus:border-[#F05A3E] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5E5A54]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="username webauthn"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1A1918] placeholder:text-[#8B857C] focus:border-[#F05A3E] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5E5A54]">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    autoComplete={
                      mode === "signin" ? "current-password" : "new-password"
                    }
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1A1918] placeholder:text-[#8B857C] focus:border-[#F05A3E] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || passkeyLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-6 py-3 text-sm font-bold text-white shadow-[3px_3px_0px_#1A1918] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#D9482D] disabled:opacity-60"
                >
                  {mode === "signin" ? (
                    <>
                      <EnvelopeSimple size={16} weight="bold" />
                      {loading ? "Signing in..." : "Sign in with Email"}
                    </>
                  ) : (
                    <>
                      <UserPlus size={16} weight="bold" />
                      {loading ? "Creating account..." : "Create Account"}
                    </>
                  )}
                </button>
              </form>

              {mode === "signin" && (
                <>
                  <div className="my-5 flex items-center gap-3">
                    <div className="h-px flex-1 bg-[#E8E3D9]" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
                      or
                    </span>
                    <div className="h-px flex-1 bg-[#E8E3D9]" />
                  </div>

                  <button
                    type="button"
                    onClick={handlePasskeySignIn}
                    disabled={loading || passkeyLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-[#1A1918] bg-white px-6 py-3 text-sm font-bold text-[#1A1918] shadow-[2px_2px_0px_#1A1918] transition-all hover:-translate-y-0.5 hover:bg-[#FFD866] disabled:opacity-60"
                  >
                    <Fingerprint
                      size={18}
                      weight="duotone"
                      className="text-[#F05A3E]"
                    />
                    {passkeyLoading
                      ? "Waiting for Passkey..."
                      : "Sign in with Passkey"}
                  </button>
                </>
              )}

              <div className="mt-6 flex items-start gap-2.5 border-t border-[#E8E3D9] pt-5 text-xs text-[#5E5A54]">
                <ShieldCheck
                  size={16}
                  weight="duotone"
                  className="mt-0.5 shrink-0 text-[#F05A3E]"
                />
                <span>
                  Register Passkeys inside your Member Portal after signing in.
                </span>
              </div>
            </div>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#8B857C]">
              <Key size={12} weight="duotone" />
              Secured by Supabase Auth &amp; WebAuthn Passkeys
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[70vh] max-w-7xl items-center justify-center px-6 py-16 text-sm text-ink-muted">
          Loading sign-in...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}

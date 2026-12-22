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
    <section className="border-b border-border-hairline bg-canvas">
      <div className="mx-auto max-w-7xl px-6 py-16 md:px-10 lg:py-24">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft size={15} weight="bold" />
          Back to home
        </Link>

        <div className="mt-10 grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-border-hairline bg-surface px-3.5 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-cobalt" />
              <span className="meta-label text-ink-muted">
                Member &amp; Organiser Portal
              </span>
            </div>

            <BlurText
              text="Your builder workspace for Jalandhar's chapter."
              delay={40}
              animateBy="words"
              direction="bottom"
              className="mt-6 font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl"
            />

            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
              Sign in to submit speaker proposals, pitch campus workshops, and
              manage your passwordless Passkeys. Event ticketing and check-ins
              remain on Cuebase Events.
            </p>

            {/* 3-Column Hairline Strip */}
            <div className="mt-12 grid grid-cols-1 divide-y divide-border-hairline border-y border-border-hairline sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {PORTAL_HIGHLIGHTS.map((item) => (
                <div
                  key={item.index}
                  className="py-6 sm:px-6 sm:first:pl-0 sm:last:pr-0"
                >
                  <span className="meta-label text-cobalt">{item.index}</span>
                  <h2 className="mt-3 font-display text-base font-semibold text-ink">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Auth Card */}
          <div className="lg:col-span-5">
            <div className="bg-blueprint-dots rounded-2xl border border-border-hairline bg-surface p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold tracking-tight text-ink">
                  {mode === "signin" ? "Sign in" : "Create account"}
                </h2>
                <span className="meta-label text-[10px] text-ink-subtle">
                  PB / IN
                </span>
              </div>

              {/* Mode Switcher */}
              <div className="mt-5 grid grid-cols-2 gap-1 rounded-full border border-border-hairline bg-canvas p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode("signin");
                    setErrorMsg(null);
                  }}
                  className={`rounded-full py-1.5 text-xs font-medium transition-colors ${
                    mode === "signin"
                      ? "bg-surface text-ink"
                      : "text-ink-muted hover:text-ink"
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
                  className={`rounded-full py-1.5 text-xs font-medium transition-colors ${
                    mode === "signup"
                      ? "bg-surface text-ink"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  Create Account
                </button>
              </div>

              {errorMsg && (
                <div className="mt-5 rounded-xl border border-track-cloud/30 bg-track-cloud-soft px-4 py-3 text-xs font-medium text-track-cloud">
                  {errorMsg}
                </div>
              )}

              {notice && (
                <div className="mt-5 rounded-xl border border-track-oss/30 bg-track-oss-soft px-4 py-3 text-xs font-medium text-track-oss">
                  {notice}
                </div>
              )}

              <form onSubmit={handleEmailAuth} className="mt-6 space-y-4">
                {mode === "signup" && (
                  <div>
                    <label className="meta-label block text-ink-muted">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Aarav Sharma"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-cobalt focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="meta-label block text-ink-muted">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="username webauthn"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-cobalt focus:outline-none"
                  />
                </div>

                <div>
                  <label className="meta-label block text-ink-muted">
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
                    className="mt-1.5 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-cobalt focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || passkeyLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-cobalt px-6 py-3 text-sm font-medium text-white transition-all hover:bg-cobalt-hover disabled:opacity-60"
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
                    <div className="h-px flex-1 bg-border-hairline" />
                    <span className="meta-label text-[10px] text-ink-subtle">
                      or
                    </span>
                    <div className="h-px flex-1 bg-border-hairline" />
                  </div>

                  <button
                    type="button"
                    onClick={handlePasskeySignIn}
                    disabled={loading || passkeyLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-border-strong bg-surface px-6 py-3 text-sm font-medium text-ink transition-colors hover:border-cobalt hover:text-cobalt disabled:opacity-60"
                  >
                    <Fingerprint
                      size={18}
                      weight="duotone"
                      className="text-cobalt"
                    />
                    {passkeyLoading
                      ? "Waiting for Passkey..."
                      : "Sign in with Passkey"}
                  </button>
                </>
              )}

              <div className="mt-6 flex items-start gap-2.5 border-t border-border-hairline pt-5 text-xs text-ink-muted">
                <ShieldCheck
                  size={16}
                  weight="duotone"
                  className="mt-0.5 shrink-0 text-cobalt"
                />
                <span>
                  Register Passkeys inside your Member Portal after signing in.
                </span>
              </div>
            </div>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-ink-subtle">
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

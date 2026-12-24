import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Coffee,
  HandWaving,
  MapPin,
  Sparkle,
  Ticket,
  Users,
} from "@phosphor-icons/react/dist/ssr";
import BlurText from "@/components/BlurText";

interface GroupHeaderProps {
  memberCount: number;
  organizerSummary: string;
  bannerUrl?: string | null;
}

export default function GroupHeader({
  memberCount,
  organizerSummary,
  bannerUrl,
}: GroupHeaderProps) {
  return (
    <section className="bg-[#FAF8F5] pt-6 pb-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rounded-3xl border border-[#E8E3D9] bg-white p-5 shadow-[0_2px_12px_rgba(26,25,24,0.04)] sm:p-8">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Left (~55%): Community Banner */}
            <div className="lg:col-span-7">
              <div className="relative aspect-[16/9] max-h-[320px] w-full overflow-hidden rounded-2xl border border-[#E8E3D9] bg-[#FAF8F5]">
                {bannerUrl ? (
                  <Image
                    src={bannerUrl}
                    alt="IBM User Group Jalandhar"
                    fill
                    priority
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 640px"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col justify-between bg-[radial-gradient(#e8e3d9_1px,transparent_1px)] [background-size:18px_18px] p-6 sm:p-8">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD866] px-3 py-1 text-xs font-semibold text-[#2B2308] transition-transform hover:-rotate-1">
                        <Sparkle size={13} weight="duotone" />
                        Chapter 01 · Punjab
                      </span>
                      <span className="rounded-full border border-[#E8E3D9] bg-white px-3 py-1 font-mono text-[11px] font-medium text-[#5E5A54]">
                        Chai + Code
                      </span>
                    </div>

                    <div>
                      <p className="font-display text-2xl font-extrabold leading-tight tracking-tight text-[#1A1918] sm:text-3xl">
                        Good code, warm chai,
                        <br />
                        <span className="text-[#F05A3E]">
                          zero 80-slide decks.
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E8E3D9] pt-3 text-xs text-[#5E5A54]">
                      <span>AI · Cloud · Quantum · Open Source</span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D7F0E0] px-2.5 py-0.5 font-medium text-[#19472B]">
                        <Ticket size={13} weight="duotone" />
                        RSVP via Cuebase
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right (~45%): Friendly Group Info & Pill CTAs */}
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8E0FF] px-3.5 py-1 text-xs font-semibold text-[#382273] transition-transform hover:-rotate-1">
                <Coffee size={14} weight="duotone" />
                Jalandhar&apos;s friendliest builder hangout
              </span>

              <BlurText
                text="IBM User Group Jalandhar"
                delay={35}
                animateBy="words"
                direction="bottom"
                className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#1A1918] sm:text-4xl"
              />

              <ul className="mt-5 space-y-2.5 text-sm text-[#5E5A54]">
                <li className="flex items-center gap-2.5">
                  <MapPin
                    size={18}
                    weight="duotone"
                    className="shrink-0 text-[#F05A3E]"
                  />
                  <span>Jalandhar, Punjab (chai &amp; code friendly)</span>
                </li>
                <li className="flex items-center gap-2.5 tabular-nums">
                  <Users
                    size={18}
                    weight="duotone"
                    className="shrink-0 text-[#F05A3E]"
                  />
                  <span>
                    {memberCount > 0
                      ? `${memberCount.toLocaleString("en-IN")} builder${memberCount === 1 ? "" : "s"} & organizers`
                      : "Open to curious builders across Punjab"}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <HandWaving
                    size={18}
                    weight="duotone"
                    className="shrink-0 text-[#F05A3E]"
                  />
                  <span>Run by {organizerSummary}</span>
                </li>
              </ul>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-full bg-[#F05A3E] px-6 py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#D9482D]"
                >
                  Count me in!
                  <ArrowRight size={15} weight="bold" />
                </Link>

                <Link
                  href="/campus"
                  className="inline-flex items-center gap-2 rounded-full border border-[#E8E3D9] bg-[#FFD866]/45 px-5 py-2.5 text-sm font-semibold text-[#2B2308] transition-all hover:-translate-y-0.5 hover:bg-[#FFD866]"
                >
                  Bring us to your campus
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CheckCircle, MoonStars, Pizza } from "@phosphor-icons/react/dist/ssr";
import type { LeadershipMember } from "@/lib/types";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function HumansAndPitch({
  leaders,
  isCampusOpen,
  groupCount,
}: {
  leaders: LeadershipMember[];
  isCampusOpen: boolean;
  groupCount: number;
}) {
  return (
    <section className="bg-[#FAF8F5] py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left (7 Cols): Humans of the Group */}
          <div className="lg:col-span-7">
            <span className="inline-block rounded-full bg-[#D7F0E0] px-3 py-1 text-[11px] font-bold text-[#19472B]">
              Humans of the group
            </span>

            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#1A1918] sm:text-3xl">
              The folks behind the chaos
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#625D55]">
              Engineers, students, and community builders across Jalandhar who
              keep the mics working and the chai flowing.
            </p>

            {leaders.length === 0 ? (
              <p className="mt-5 text-xs text-[#625D55]">
                Leaders added in the Admin Console appear here.
              </p>
            ) : (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="flex flex-wrap -space-x-3">
                  {leaders.slice(0, 10).map((person) => (
                    <Link
                      key={person.id}
                      href="/track-leads"
                      className="group/avatar relative"
                    >
                      <div className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-2 border-[#FAF8F5] bg-[#E8E0FF] text-xs font-bold text-[#382273] transition-transform group-hover/avatar:z-10 group-hover/avatar:-translate-y-1">
                        {person.avatar_url ? (
                          <Image
                            src={person.avatar_url}
                            alt={person.full_name}
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        ) : (
                          getInitials(person.full_name)
                        )}
                      </div>

                      {/* Hover Tooltip */}
                      <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-xl border-[1.5px] border-[#1A1918] bg-white px-3 py-1.5 text-[11px] font-bold text-[#1A1918] shadow-[2px_2px_0px_#1A1918] group-hover/avatar:block">
                        {person.full_name} ·{" "}
                        <span className="font-medium text-[#F05A3E]">
                          {person.display_role}
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>

                <Link
                  href="/track-leads"
                  className="ml-2 inline-flex items-center gap-1 rounded-full border border-[#1A1918]/20 bg-white px-4 py-2 text-xs font-bold text-[#1A1918] transition-colors hover:border-[#1A1918]"
                >
                  Meet all humans
                  <ArrowRight size={12} weight="bold" />
                </Link>
              </div>
            )}
          </div>

          {/* Right (5 Cols): Sticky-Note Campus Pitch Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border-[1.5px] border-[#1A1918] bg-[#FFFDF7] p-6 shadow-[4px_4px_0px_#1A1918] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border border-[#1A1918] px-3 py-1 text-[11px] font-bold -rotate-1 ${
                    isCampusOpen
                      ? "bg-[#D7F0E0] text-[#19472B]"
                      : "bg-[#FFD866] text-[#2B2308]"
                  }`}
                >
                  {isCampusOpen ? (
                    <CheckCircle size={13} weight="duotone" />
                  ) : (
                    <MoonStars size={13} weight="duotone" />
                  )}
                  {isCampusOpen
                    ? "Apps wide open!"
                    : "Apps napping · back soon"}
                </span>

                {groupCount > 0 && (
                  <span className="font-mono text-[11px] font-semibold text-[#625D55]">
                    {groupCount} campus group{groupCount === 1 ? "" : "s"}
                  </span>
                )}
              </div>

              <h3 className="mt-4 font-display text-xl font-extrabold text-[#1A1918]">
                Want us to invade your campus?
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-[#625D55] sm:text-sm">
                Pitch a workshop at your university, build your own campus crew,
                and{" "}
                <span className="inline-flex items-center gap-1 font-bold text-[#1A1918]">
                  <Pizza size={14} weight="duotone" className="text-[#F05A3E]" />
                  yes, we cover the food.
                </span>
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link
                  href="/campus"
                  className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#D9482D]"
                >
                  Explore Campus Groups
                  <ArrowRight size={13} weight="bold" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

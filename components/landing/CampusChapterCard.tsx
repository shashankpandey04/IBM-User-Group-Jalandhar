import Link from "next/link";
import {
  ArrowRight,
  CheckCircle,
  MoonStars,
  Pizza,
} from "@phosphor-icons/react/dist/ssr";

export default function CampusChapterCard({
  isCampusOpen,
  groupCount,
}: {
  isCampusOpen: boolean;
  groupCount: number;
}) {
  return (
    <section
      id="campus"
      className="scroll-mt-32 rounded-3xl border border-[#E8E3D9] bg-white p-6 shadow-[0_1px_6px_rgba(26,25,24,0.03)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold transition-transform hover:-rotate-1 ${
            isCampusOpen
              ? "bg-[#D7F0E0] text-[#19472B]"
              : "bg-[#FFD866] text-[#2B2308]"
          }`}
        >
          {isCampusOpen ? (
            <CheckCircle size={14} weight="duotone" />
          ) : (
            <MoonStars size={14} weight="duotone" />
          )}
          {isCampusOpen
            ? "Campus Lead apps are wide open!"
            : "Apps are taking a quick nap — back soon!"}
        </span>

        {groupCount > 0 && (
          <span className="rounded-full bg-[#DCEEFF] px-3 py-1 font-mono text-[11px] font-semibold text-[#143B66] tabular-nums">
            {groupCount} active university group{groupCount === 1 ? "" : "s"}
          </span>
        )}
      </div>

      <h2 className="mt-4 font-display text-xl font-bold text-[#1A1918] sm:text-2xl">
        Bring IBM UG Jalandhar to your campus
      </h2>

      <p className="mt-2 text-sm leading-relaxed text-[#5E5A54]">
        Start a student chapter at your university, pitch the hands-on labs your
        friends actually want to attend, and let us{" "}
        <span className="inline-flex items-center gap-1 rounded-full bg-[#D7F0E0] px-2 py-0.5 font-semibold text-[#19472B]">
          <Pizza size={13} weight="duotone" />
          cover food &amp; snacks for everyone
        </span>{" "}
        at approved sessions.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Link
          href="/campus"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#F05A3E] px-5 py-2.5 text-xs font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#D9482D]"
        >
          Explore Campus Chapters
          <ArrowRight size={13} weight="bold" />
        </Link>

        {isCampusOpen && (
          <Link
            href="/apply/campus_lead"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E3D9] bg-[#FAF8F5] px-5 py-2.5 text-xs font-semibold text-[#1A1918] transition-colors hover:border-[#F05A3E] hover:text-[#F05A3E]"
          >
            Apply as Campus Lead
          </Link>
        )}
      </div>
    </section>
  );
}

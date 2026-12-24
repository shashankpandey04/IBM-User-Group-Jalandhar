import Image from "next/image";
import {
  ArrowUpRight,
  GithubLogo,
  LinkedinLogo,
} from "@phosphor-icons/react/dist/ssr";
import SpotlightCard from "@/components/SpotlightCard";
import TrackBadge from "@/components/TrackBadge";
import type { LeadershipMember } from "@/lib/types";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function LeaderCard({
  member,
  compact = false,
}: {
  member: LeadershipMember;
  compact?: boolean;
}) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border-[1.5px] border-[#E5DFD5] bg-white p-6 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[#1A1918] hover:shadow-[4px_4px_0px_#1A1918]">
      <div>
        <div className="flex items-start gap-4">
          <div
            className={`relative shrink-0 overflow-hidden rounded-2xl border-[1.5px] border-[#1A1918]/15 bg-[#FAF8F5] ${
              compact ? "h-16 w-16" : "h-20 w-20 sm:h-24 sm:w-24"
            }`}
          >
            {member.avatar_url ? (
              <Image
                src={member.avatar_url}
                alt={member.full_name}
                fill
                className="object-cover transition-transform duration-300 hover:scale-105"
                sizes={compact ? "64px" : "96px"}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#E8E0FF] font-display text-lg font-bold text-[#382273]">
                {getInitials(member.full_name)}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {member.track && <TrackBadge track={member.track} />}
              {member.leader_groups?.name && (
                <span className="rounded-full border border-[#1A1918]/15 bg-[#FFD866] px-2.5 py-0.5 text-[10px] font-bold text-[#2B2308]">
                  {member.leader_groups.name}
                </span>
              )}
            </div>

            <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-[#1A1918]">
              {member.full_name}
            </h3>
            <p className="text-xs font-semibold text-[#F05A3E]">
              {member.display_role}
              {member.institution ? ` · ${member.institution}` : ""}
            </p>
            {member.tenure && (
              <p className="mt-1 text-[11px] font-medium text-[#8B857C]">
                {member.tenure}
              </p>
            )}
          </div>
        </div>

        {member.bio && (
          <p className="mt-4 text-sm leading-relaxed text-[#5E5A54]">
            {member.bio}
          </p>
        )}

        {member.skills && member.skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {member.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-[#E5DFD5] bg-[#FAF8F5] px-2.5 py-0.5 text-[11px] font-medium text-[#5E5A54]"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      {(member.linkedin_url || member.github_url) && (
        <div className="mt-5 flex items-center gap-2 border-t border-[#E8E3D9] pt-4">
          {member.linkedin_url && (
            <a
              href={member.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD5] bg-[#FAF8F5] px-3 py-1 text-xs font-semibold text-[#1A1918] transition-colors hover:border-[#1A1918] hover:bg-[#DCEEFF]"
            >
              <LinkedinLogo size={14} weight="duotone" />
              LinkedIn
              <ArrowUpRight size={11} weight="bold" />
            </a>
          )}
          {member.github_url && (
            <a
              href={member.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD5] bg-[#FAF8F5] px-3 py-1 text-xs font-semibold text-[#1A1918] transition-colors hover:border-[#1A1918] hover:bg-[#D7F0E0]"
            >
              <GithubLogo size={14} weight="duotone" />
              GitHub
              <ArrowUpRight size={11} weight="bold" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}

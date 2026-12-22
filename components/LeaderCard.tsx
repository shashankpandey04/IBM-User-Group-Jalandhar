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
    <SpotlightCard
      spotlightColor="rgba(15, 98, 254, 0.06)"
      className="flex flex-col justify-between rounded-2xl border border-border-hairline bg-surface p-6"
    >
      <div>
        <div className="flex items-start gap-4">
          <div
            className={`relative shrink-0 overflow-hidden rounded-2xl border border-border-hairline bg-mist ${
              compact ? "h-16 w-16" : "h-20 w-20 sm:h-24 sm:w-24"
            }`}
          >
            {member.avatar_url ? (
              <Image
                src={member.avatar_url}
                alt={member.full_name}
                fill
                className="object-cover grayscale transition-all duration-300 hover:grayscale-0"
                sizes={compact ? "64px" : "96px"}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-display text-lg font-bold text-ink-muted">
                {getInitials(member.full_name)}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {member.track && <TrackBadge track={member.track} />}
              {member.leader_groups?.name && (
                <span className="meta-label rounded-full border border-border-hairline bg-canvas px-2.5 py-0.5 text-[10px] text-ink-muted">
                  {member.leader_groups.name}
                </span>
              )}
            </div>

            <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-ink">
              {member.full_name}
            </h3>
            <p className="text-xs font-medium text-cobalt">
              {member.display_role}
              {member.institution ? ` • ${member.institution}` : ""}
            </p>
            {member.tenure && (
              <p className="meta-label mt-1.5 text-[10px] text-ink-subtle">
                {member.tenure}
              </p>
            )}
          </div>
        </div>

        {member.bio && (
          <p className="mt-4 text-sm leading-relaxed text-ink-muted">
            {member.bio}
          </p>
        )}

        {member.skills && member.skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {member.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-border-hairline bg-canvas px-2.5 py-0.5 text-[11px] font-medium text-ink-muted"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      {(member.linkedin_url || member.github_url) && (
        <div className="mt-5 flex items-center gap-2 border-t border-border-hairline pt-4">
          {member.linkedin_url && (
            <a
              href={member.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline bg-canvas px-3 py-1 text-xs font-medium text-ink transition-colors hover:border-cobalt/40 hover:text-cobalt"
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
              className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline bg-canvas px-3 py-1 text-xs font-medium text-ink transition-colors hover:border-ink/40"
            >
              <GithubLogo size={14} weight="duotone" />
              GitHub
              <ArrowUpRight size={11} weight="bold" />
            </a>
          )}
        </div>
      )}
    </SpotlightCard>
  );
}

import { STAGE_MAP } from "@/lib/application-stages";
import type { ApplicationStatus, ApplicationTimelineEntry } from "@/lib/types";

export default function ApplicationTimeline({
  timeline,
  fallbackStatus,
  createdAt,
}: {
  timeline?: ApplicationTimelineEntry[];
  fallbackStatus: ApplicationStatus;
  createdAt: string;
}) {
  const entries: ApplicationTimelineEntry[] =
    Array.isArray(timeline) && timeline.length > 0
      ? timeline
      : [
          {
            status: fallbackStatus,
            note: null,
            actor_name: null,
            created_at: createdAt,
          },
        ];

  return (
    <div className="space-y-3">
      {entries.map((entry, idx) => {
        const meta = STAGE_MAP[entry.status] ?? STAGE_MAP.submitted;
        const isLast = idx === entries.length - 1;
        return (
          <div key={idx} className="relative flex gap-3 pl-1">
            {!isLast && (
              <span className="absolute top-3.5 left-[7px] h-[calc(100%-4px)] w-px bg-border-hairline" />
            )}
            <span
              className={`relative mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${meta.dotClass}`}
            />
            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-xs font-semibold text-ink">
                  {meta.label}
                </span>
                <span className="font-mono text-[10px] text-ink-subtle">
                  {new Date(entry.created_at).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
              {entry.note && (
                <p className="mt-0.5 text-xs text-ink-muted">{entry.note}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

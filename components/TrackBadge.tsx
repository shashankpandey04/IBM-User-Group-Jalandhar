import { TRACKS } from "@/lib/tracks";
import type { TrackId } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function TrackBadge({
  track,
  className,
}: {
  track: TrackId;
  className?: string;
}) {
  const meta = TRACKS[track];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
        meta.badgeClass,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dotClass)} />
      {meta.shortLabel}
    </span>
  );
}

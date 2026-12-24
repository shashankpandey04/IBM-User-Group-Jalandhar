import type { ApplicationStatus } from "@/lib/types";

export interface StageMeta {
  id: ApplicationStatus;
  label: string;
  badgeClass: string;
  dotClass: string;
}

export const APPLICATION_STAGES: StageMeta[] = [
  {
    id: "submitted",
    label: "Submitted",
    badgeClass: "bg-cobalt-soft text-cobalt border-cobalt/20",
    dotClass: "bg-cobalt",
  },
  {
    id: "under_review",
    label: "Under Review",
    badgeClass:
      "bg-track-quantum-soft text-track-quantum border-track-quantum/20",
    dotClass: "bg-track-quantum",
  },
  {
    id: "technical",
    label: "Technical Evaluation",
    badgeClass: "bg-track-ai-soft text-track-ai border-track-ai/20",
    dotClass: "bg-track-ai",
  },
  {
    id: "interview",
    label: "Interview",
    badgeClass: "bg-track-ai-soft text-track-ai border-track-ai/20",
    dotClass: "bg-track-ai",
  },
  {
    id: "shortlisted",
    label: "Shortlisted",
    badgeClass: "bg-cobalt-soft text-cobalt border-cobalt/20",
    dotClass: "bg-cobalt",
  },
  {
    id: "approved",
    label: "Approved",
    badgeClass: "bg-track-oss-soft text-track-oss border-track-oss/20",
    dotClass: "bg-track-oss",
  },
  {
    id: "rejected",
    label: "Rejected",
    badgeClass: "bg-track-cloud-soft text-track-cloud border-track-cloud/20",
    dotClass: "bg-track-cloud",
  },
];

export const STAGE_MAP: Record<ApplicationStatus, StageMeta> = Object.fromEntries(
  APPLICATION_STAGES.map((s) => [s.id, s])
) as Record<ApplicationStatus, StageMeta>;

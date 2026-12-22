import type { TrackId } from "./types";

export interface TrackMeta {
  id: TrackId;
  index: string;
  label: string;
  shortLabel: string;
  description: string;
  badgeClass: string;
  dotClass: string;
}

export const TRACKS: Record<TrackId, TrackMeta> = {
  ai: {
    id: "ai",
    index: "01",
    label: "watsonx & Applied AI",
    shortLabel: "AI & watsonx",
    description:
      "Granite foundation models, RAG pipelines, agentic workflows, and responsible AI in production.",
    badgeClass: "bg-track-ai-soft text-track-ai border-track-ai/20",
    dotClass: "bg-track-ai",
  },
  cloud: {
    id: "cloud",
    index: "02",
    label: "Hybrid Cloud & OpenShift",
    shortLabel: "Cloud & OpenShift",
    description:
      "Kubernetes orchestration, Red Hat OpenShift, GitOps, and resilient multi-cloud architectures.",
    badgeClass: "bg-track-cloud-soft text-track-cloud border-track-cloud/20",
    dotClass: "bg-track-cloud",
  },
  quantum: {
    id: "quantum",
    index: "03",
    label: "Quantum Computing & Qiskit",
    shortLabel: "Quantum & Qiskit",
    description:
      "Quantum circuits, Qiskit SDK labs, variational algorithms, and quantum-ready cryptography.",
    badgeClass:
      "bg-track-quantum-soft text-track-quantum border-track-quantum/20",
    dotClass: "bg-track-quantum",
  },
  oss: {
    id: "oss",
    index: "04",
    label: "Open Source & Systems",
    shortLabel: "Open Source",
    description:
      "Linux kernel tooling, observability, distributed systems, and upstream open-source contributions.",
    badgeClass: "bg-track-oss-soft text-track-oss border-track-oss/20",
    dotClass: "bg-track-oss",
  },
};

export const TRACK_LIST: TrackMeta[] = Object.values(TRACKS);

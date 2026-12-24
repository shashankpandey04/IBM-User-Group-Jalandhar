import Link from "next/link";
import {
  Atom,
  Brain,
  CloudCheck,
  TerminalWindow,
} from "@phosphor-icons/react/dist/ssr";

const TRACK_CARDS = [
  {
    id: "ai",
    title: "watsonx & Applied AI",
    description:
      "Granite models, RAG pipelines, and AI agents that actually behave.",
    bgClass: "bg-[#E8E0FF]",
    textClass: "text-[#382273]",
    icon: Brain,
  },
  {
    id: "cloud",
    title: "Hybrid Cloud & OpenShift",
    description:
      "Kubernetes clusters, containers, and keeping prod up at 2 AM.",
    bgClass: "bg-[#DCEEFF]",
    textClass: "text-[#143B66]",
    icon: CloudCheck,
  },
  {
    id: "quantum",
    title: "Quantum Computing & Qiskit",
    description:
      "Qubits, circuits, and pretending we understand superposition.",
    bgClass: "bg-[#D7F0E0]",
    textClass: "text-[#19472B]",
    icon: Atom,
  },
  {
    id: "oss",
    title: "Open Source & Systems",
    description:
      "Linux tinkering, distributed systems, and shipping real PRs.",
    bgClass: "bg-[#FFD866]",
    textClass: "text-[#2B2308]",
    icon: TerminalWindow,
  },
] as const;

export default function TracksSection() {
  return (
    <section id="tracks" className="scroll-mt-32 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold text-[#1A1918]">
          What we geek out on
        </h2>
        <Link
          href="/track-leads"
          className="text-xs font-semibold text-[#F05A3E] hover:underline"
        >
          Meet Track Leads
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {TRACK_CARDS.map((track) => {
          const Icon = track.icon;
          return (
            <Link
              key={track.id}
              href={`/events?track=${track.id}`}
              className={`group flex items-start gap-3.5 rounded-2xl border border-[#E8E3D9] p-4 transition-all hover:-translate-y-0.5 hover:border-[#F05A3E] ${track.bgClass} ${track.textClass}`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/80 transition-transform group-hover:-rotate-3">
                <Icon size={20} weight="duotone" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-sm font-bold">
                  {track.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed opacity-90">
                  {track.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

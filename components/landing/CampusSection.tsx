import Link from "next/link";
import {
  ArrowUpRight,
  Flask,
  MicrophoneStage,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";
import AnimatedContent from "@/components/AnimatedContent";
import { getApplicationFormByType } from "@/lib/data";

const PILLARS = [
  {
    index: "01",
    title: "Hands-On Labs",
    description:
      "Guided sessions on watsonx, OpenShift, and Qiskit tailored for student builders.",
    icon: <Flask size={22} weight="duotone" className="text-cobalt" />,
  },
  {
    index: "02",
    title: "Practitioner Talks",
    description:
      "Candid architecture walkthroughs and career conversations with engineers.",
    icon: (
      <MicrophoneStage size={22} weight="duotone" className="text-cobalt" />
    ),
  },
  {
    index: "03",
    title: "Campus Co-Hosting",
    description:
      "Partnering with university clubs and departments across Jalandhar and Punjab.",
    icon: <UsersThree size={22} weight="duotone" className="text-cobalt" />,
  },
];

export default async function CampusSection() {
  const campusForm = await getApplicationFormByType("campus_lead");
  const isOpen = campusForm?.is_open ?? false;

  return (
    <section
      id="campus"
      className="border-b border-border-hairline bg-mist py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <AnimatedContent distance={24} direction="vertical" duration={0.6}>
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-border-hairline bg-surface px-3 py-1">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isOpen ? "bg-track-oss" : "bg-ink-subtle"
                  }`}
                />
                <span className="meta-label text-[10px] text-ink-muted">
                  Campus Outreach •{" "}
                  {isOpen ? "Applications Open" : "Applications Closed"}
                </span>
              </div>

              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Bring IBM User Group to your campus.
              </h2>

              <p className="mt-3 text-base leading-relaxed text-ink-muted">
                Apply to become a volunteer Campus Lead, pitch the tech events
                you want to host at your college, and let us cover food costs
                for all attendees.
              </p>
            </div>

            <div className="shrink-0">
              <Link
                href="/campus"
                className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-surface px-6 py-3 text-sm font-medium text-ink transition-all hover:-translate-y-0.5 hover:border-cobalt hover:text-cobalt"
              >
                Explore Campus Program
                <ArrowUpRight size={15} weight="bold" />
              </Link>
            </div>
          </div>
        </AnimatedContent>

        <div className="mt-14 grid grid-cols-1 divide-y divide-border-hairline border-y border-border-hairline md:grid-cols-3 md:divide-x md:divide-y-0">
          {PILLARS.map((pillar) => (
            <div
              key={pillar.index}
              className="flex flex-col justify-between py-8 md:px-8 md:first:pl-0 md:last:pr-0"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="meta-label text-ink-subtle">
                    {pillar.index}
                  </span>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border-hairline bg-surface">
                    {pillar.icon}
                  </div>
                </div>

                <h3 className="mt-6 font-display text-xl font-semibold tracking-tight text-ink">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {pillar.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

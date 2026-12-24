import { Suspense } from "react";
import type { Metadata } from "next";
import Hero from "@/components/landing/Hero";

export const metadata: Metadata = {
  title: "IBM User Group Jalandhar — AI, Hybrid Cloud & Open Source",
  description:
    "An open, practitioner-led developer community in Jalandhar, Punjab exploring watsonx, Applied AI, Hybrid Cloud, OpenShift, Qiskit, and Open Source systems.",
  alternates: { canonical: "/" },
};
import TracksSection from "@/components/landing/TracksSection";
import UpcomingEventsPreview from "@/components/landing/UpcomingEventsPreview";
import TeamSection from "@/components/landing/TeamSection";
import CampusSection from "@/components/landing/CampusSection";
import JoinSection from "@/components/landing/JoinSection";

export default function HomePage() {
  return (
    <>
      <Hero />
      <TracksSection />
      <Suspense
        fallback={
          <section className="border-b border-border-hairline bg-mist py-20 md:py-28">
            <div className="mx-auto max-w-7xl px-6 md:px-10">
              <div className="h-48 animate-pulse rounded-2xl bg-surface" />
            </div>
          </section>
        }
      >
        <UpcomingEventsPreview />
      </Suspense>
      <Suspense fallback={null}>
        <TeamSection />
      </Suspense>
      <Suspense fallback={null}>
        <CampusSection />
      </Suspense>
      <JoinSection />
    </>
  );
}

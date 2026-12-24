import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getEventsByHostGroup,
  getGroupApplicationForms,
  getGroupMembers,
  getLeaderGroupBySlug,
} from "@/lib/data";
import CampusGroupDetailClient from "@/components/CampusGroupDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const group = await getLeaderGroupBySlug(slug);
  if (!group) return { title: "Group Not Found" };
  return {
    title: group.name,
    description:
      group.description ||
      `Campus chapter of IBM User Group Jalandhar at ${group.name}.`,
  };
}

async function GroupDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const group = await getLeaderGroupBySlug(slug);

  if (!group) {
    notFound();
  }

  const [leads, events, groupForms] = await Promise.all([
    getGroupMembers(group.id),
    getEventsByHostGroup(group.id),
    getGroupApplicationForms(group.id),
  ]);

  return (
    <CampusGroupDetailClient
      group={group}
      leads={leads}
      events={events}
      forms={groupForms}
    />
  );
}

export default function CampusGroupDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-6 py-16 md:px-10">
          <div className="h-72 animate-pulse rounded-2xl border border-border-hairline bg-surface" />
        </div>
      }
    >
      <GroupDetailLoader params={params} />
    </Suspense>
  );
}

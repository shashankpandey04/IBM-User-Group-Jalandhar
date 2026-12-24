import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import type { LeadershipMember } from "@/lib/types";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function TeamSection({
  organizers,
}: {
  organizers: LeadershipMember[];
}) {
  return (
    <div
      id="organizers"
      className="scroll-mt-32 rounded-3xl border border-[#E8E3D9] bg-white p-5 shadow-[0_1px_6px_rgba(26,25,24,0.03)]"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-bold text-[#1A1918]">
          The folks making it happen
        </h2>
        <Link
          href="/track-leads"
          className="text-xs font-semibold text-[#F05A3E] hover:underline"
        >
          See all
        </Link>
      </div>

      {organizers.length === 0 ? (
        <p className="mt-3 text-xs text-[#5E5A54]">
          Organizers added in the Admin Console will appear here.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-[#E8E3D9]">
          {organizers.slice(0, 6).map((person) => (
            <li
              key={person.id}
              className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E8E3D9] bg-[#FAF8F5] text-xs font-bold text-[#5E5A54]">
                {person.avatar_url ? (
                  <Image
                    src={person.avatar_url}
                    alt={person.full_name}
                    fill
                    className="object-cover"
                    sizes="40px"
                  />
                ) : (
                  getInitials(person.full_name)
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#1A1918]">
                  {person.full_name}
                </p>
                <p className="truncate text-xs text-[#5E5A54]">
                  {person.display_role}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 border-t border-[#E8E3D9] pt-3">
        <Link
          href="/campus"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#F05A3E] hover:underline"
        >
          Meet campus chapters
          <ArrowRight size={12} weight="bold" />
        </Link>
      </div>
    </div>
  );
}

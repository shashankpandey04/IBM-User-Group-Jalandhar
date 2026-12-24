import Link from "next/link";
import { ArrowRight, Megaphone } from "@phosphor-icons/react/dist/ssr";
import { getAnnouncementBanner } from "@/lib/data";

export default async function AnnouncementBanner() {
  const banner = await getAnnouncementBanner();

  if (!banner || !banner.enabled || !banner.message) {
    return null;
  }

  return (
    <div className="border-b-[1.5px] border-[#1A1918]/15 bg-[#FFD866] px-4 py-2 text-xs text-[#2B2308]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2 text-center">
        <Megaphone size={14} weight="duotone" className="text-[#1A1918]" />
        <span className="font-semibold">{banner.message}</span>
        {banner.link_url && (
          <Link
            href={banner.link_url}
            className="inline-flex items-center gap-1 rounded-full border border-[#1A1918] bg-white px-2.5 py-0.5 font-bold text-[#1A1918] transition-colors hover:bg-[#F05A3E] hover:text-white"
          >
            {banner.link_text || "Learn more"}
            <ArrowRight size={12} weight="bold" />
          </Link>
        )}
      </div>
    </div>
  );
}

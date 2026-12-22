import Link from "next/link";
import { ArrowRight, Megaphone } from "@phosphor-icons/react/dist/ssr";
import { getAnnouncementBanner } from "@/lib/data";

export default async function AnnouncementBanner() {
  const banner = await getAnnouncementBanner();

  if (!banner || !banner.enabled || !banner.message) {
    return null;
  }

  return (
    <div className="border-b border-cobalt/15 bg-cobalt-soft px-4 py-2 text-xs text-ink">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-2 text-center">
        <Megaphone size={14} weight="duotone" className="text-cobalt" />
        <span className="font-medium">{banner.message}</span>
        {banner.link_url && (
          <Link
            href={banner.link_url}
            className="inline-flex items-center gap-1 font-semibold text-cobalt hover:underline"
          >
            {banner.link_text || "Learn more"}
            <ArrowRight size={12} weight="bold" />
          </Link>
        )}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle,
  Clock,
  DownloadSimple,
  Eye,
  FilePlus,
  MagnifyingGlass,
  Prohibit,
  X,
  XCircle,
} from "@phosphor-icons/react";
import OfferLetterDocument from "@/components/offers/OfferLetterDocument";
import {
  issueOfferLetterAction,
  revokeOfferLetterAction,
} from "@/app/offers/actions";
import {
  searchProfilesAction,
  type ProfileSearchHit,
} from "@/app/admin/actions";
import { downloadOfferLetterPdf } from "@/lib/offer-pdf";
import type {
  LeaderCategory,
  LeaderGroup,
  OfferLetter,
} from "@/lib/types";

interface UserOption {
  id: string;
  full_name: string;
  email: string | null;
  institution: string | null;
}

const ROLE_LABELS: Record<LeaderCategory, string> = {
  campus_lead: "Campus Lead",
  track_lead: "Track Lead",
  leadership: "Core Leadership",
  core_team: "Campus Core Team",
  volunteer: "Campus Volunteer",
};

export default function OfferIssuerManager({
  mode,
  offers,
  allowedCategories,
  groups,
  fixedGroupId,
  users = [],
}: {
  mode: "admin" | "campus";
  offers: OfferLetter[];
  allowedCategories: LeaderCategory[];
  groups: LeaderGroup[];
  fixedGroupId?: string;
  users?: UserOption[];
}) {
  const router = useRouter();
  const [selectedProfileId, setSelectedProfileId] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [roleCategory, setRoleCategory] = useState<LeaderCategory>(
    allowedCategories[0]
  );
  const [roleTitle, setRoleTitle] = useState(
    ROLE_LABELS[allowedCategories[0]]
  );
  const [groupId, setGroupId] = useState(fixedGroupId ?? "");
  const [institution, setInstitution] = useState("");
  const [tenure, setTenure] = useState("2026–2027");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState("");
  const [userHits, setUserHits] = useState<ProfileSearchHit[]>([]);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scopeFilter, setScopeFilter] = useState<"all" | "regional" | "campus">("all");
  const [previewOffer, setPreviewOffer] = useState<OfferLetter | null>(null);

  useEffect(() => {
    if (mode !== "admin" || !userMenuOpen) return;
    const t = setTimeout(async () => {
      const hits = await searchProfilesAction(userSearch);
      setUserHits(hits);
    }, 220);
    const visibleOffers = offers.filter((o) => {
    if (mode !== "admin" || scopeFilter === "all") return true;
    const isCampusTeam =
      o.role_category === "core_team" || o.role_category === "volunteer";
    return scopeFilter === "campus" ? isCampusTeam : !isCampusTeam;
  });

  return () => clearTimeout(t);
  }, [mode, userSearch, userMenuOpen]);

  const handleUserPick = (id: string) => {
    setSelectedProfileId(id);
    const u = users.find((x) => x.id === id);
    if (u) {
      setRecipientName(u.full_name);
      setRecipientEmail(u.email ?? "");
      setInstitution(u.institution ?? "");
    }
  };

  const handleCategoryChange = (cat: LeaderCategory) => {
    setRoleCategory(cat);
    setRoleTitle(ROLE_LABELS[cat]);
  };

  const handleIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);

    const res = await issueOfferLetterAction({
      recipient_profile_id: selectedProfileId || null,
      recipient_name: recipientName,
      recipient_email: recipientEmail,
      role_category: roleCategory,
      role_title: roleTitle,
      group_id: fixedGroupId ?? (groupId || null),
      institution: institution || null,
      tenure,
      description: description || null,
    });

    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || "Could not issue offer letter.");
      return;
    }

    setSelectedProfileId("");
    setRecipientName("");
    setRecipientEmail("");
    setInstitution("");
    setDescription("");
    setNotice("Offer letter issued! The recipient can sign it from their Member Portal.");
    router.refresh();
  };

  const handleRevoke = async (id: string) => {
    setBusyId(id);
    setError(null);
    const res = await revokeOfferLetterAction(id);
    setBusyId(null);
    if (!res.ok) {
      setError(res.error || "Failed to revoke.");
      return;
    }
    router.refresh();
  };

  const visibleOffers = offers.filter((o) => {
    if (mode !== "admin" || scopeFilter === "all") return true;
    const isCampusTeam =
      o.role_category === "core_team" || o.role_category === "volunteer";
    return scopeFilter === "campus" ? isCampusTeam : !isCampusTeam;
  });

  return (
    <div className="space-y-8">
      {/* Issue New Offer Form */}
      <form
        onSubmit={handleIssue}
        className="space-y-5 rounded-3xl border-[1.5px] border-[#1A1918] bg-white p-6 shadow-[4px_4px_0px_#1A1918]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8E3D9] pb-4">
          <div>
            <span className="inline-flex rounded-full bg-[#FFD866] px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#2B2308]">
              {mode === "admin"
                ? "Regional & Campus Leads Only"
                : "Campus Core Team & Volunteers"}
            </span>
            <h2 className="mt-1.5 font-display text-lg font-extrabold text-[#1A1918]">
              Issue Offer Letter
            </h2>
          </div>
          <p className="text-xs text-[#5E5A54]">
            {mode === "admin"
              ? "Campus Core Team & Volunteers are managed by Campus Leads."
              : "Recipients accept & digitally sign in their Member Portal."}
          </p>
        </div>

        {error && (
          <div className="rounded-2xl border border-[#F05A3E]/30 bg-[#FFF0EC] px-4 py-3 text-xs font-semibold text-[#F05A3E]">
            {error}
          </div>
        )}
        {notice && (
          <div className="rounded-2xl border border-[#14532D]/30 bg-[#DCFCE7] px-4 py-3 text-xs font-bold text-[#14532D]">
            {notice}
          </div>
        )}

        {mode === "admin" && (
          <div className="relative">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5E5A54]">
              Quick-fill from Registered User (live search)
            </label>
            <div className="relative mt-1.5">
              <MagnifyingGlass
                size={15}
                weight="bold"
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#5E5A54]"
              />
              <input
                type="search"
                placeholder="Type name or email to auto-fill..."
                value={userSearch}
                onFocus={() => setUserMenuOpen(true)}
                onChange={(e) => {
                  setUserSearch(e.target.value);
                  setUserMenuOpen(true);
                }}
                className="w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] py-2.5 pr-4 pl-9 text-sm text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
              />
              {userMenuOpen && userHits.length > 0 && (
                <div className="absolute z-30 mt-1 max-h-52 w-full overflow-y-auto rounded-2xl border-[1.5px] border-[#1A1918] bg-white p-1.5 shadow-[4px_4px_0px_#1A1918]">
                  {userHits.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        setSelectedProfileId(u.id);
                        setRecipientName(u.full_name);
                        setRecipientEmail(u.email ?? "");
                        setInstitution(u.institution ?? "");
                        setUserSearch(`${u.full_name}${u.email ? ` (${u.email})` : ""}`);
                        setUserMenuOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs hover:bg-[#FFF0EC]"
                    >
                      <span className="font-bold text-[#1A1918]">{u.full_name}</span>
                      <span className="font-mono text-[10px] text-[#5E5A54]">{u.email}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {mode !== "admin" && users.length > 0 && (
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5E5A54]">
              Quick-fill from Registered User (optional)
            </label>
            <select
              value={selectedProfileId}
              onChange={(e) => handleUserPick(e.target.value)}
              className="mt-1.5 w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
            >
              <option value="">-- Enter manually or pick a user --</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.full_name} {u.email ? `(${u.email})` : ""}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5E5A54]">
              Recipient Name
            </label>
            <input
              required
              placeholder="e.g. Ananya Verma"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5E5A54]">
              Recipient Email
            </label>
            <input
              type="email"
              required
              placeholder="ananya@example.com"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              className="mt-1.5 w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5E5A54]">
              Role Category
            </label>
            <select
              value={roleCategory}
              onChange={(e) =>
                handleCategoryChange(e.target.value as LeaderCategory)
              }
              className="mt-1.5 w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
            >
              {allowedCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {ROLE_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5E5A54]">
              Official Role Title
            </label>
            <input
              required
              placeholder="e.g. Campus Lead / Design Lead"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="mt-1.5 w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
            />
          </div>

          {!fixedGroupId && (
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5E5A54]">
                Campus Group (if applicable)
              </label>
              <select
                value={groupId}
                onChange={(e) => setGroupId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
              >
                <option value="">IBM User Group Jalandhar (Regional)</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5E5A54]">
              Institution / College
            </label>
            <input
              placeholder="e.g. Lovely Professional University"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              className="mt-1.5 w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5E5A54]">
              Tenure
            </label>
            <input
              required
              placeholder="2026–2027"
              value={tenure}
              onChange={(e) => setTenure(e.target.value)}
              className="mt-1.5 w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5E5A54]">
            Responsibilities &amp; Welcome Note (optional)
          </label>
          <textarea
            rows={3}
            placeholder="Outline key responsibilities, event coordination expectations, etc."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1.5 w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-6 py-2.5 text-xs font-bold text-white shadow-[3px_3px_0px_#1A1918] transition-all hover:-translate-y-0.5 hover:bg-[#D9482D] disabled:opacity-60"
        >
          <FilePlus size={15} weight="bold" />
          {submitting ? "Issuing..." : "Issue Offer Letter"}
        </button>
      </form>

      {/* Issued Offer Letters Table */}
      <div className="overflow-hidden rounded-3xl border-[1.5px] border-[#E5DFD5] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E3D9] px-6 py-4">
          <h3 className="font-display text-base font-extrabold text-[#1A1918]">
            Issued Offer Letters ({visibleOffers.length})
          </h3>
          {mode === "admin" && (
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "all", label: "All Offers" },
                  { id: "regional", label: "Campus & Regional Leads" },
                  { id: "campus", label: "Campus Core Team & Volunteers" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setScopeFilter(f.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                    scopeFilter === f.id
                      ? "bg-[#1A1918] text-white"
                      : "bg-[#FAF8F5] text-[#5E5A54] hover:text-[#1A1918]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {visibleOffers.length === 0 ? (
          <p className="p-8 text-center text-xs text-[#5E5A54]">
            No offer letters match this filter.
          </p>
        ) : (
          <div className="divide-y divide-[#E8E3D9]">
            {visibleOffers.map((offer) => {
              const isCampusManaged =
                mode === "admin" &&
                (offer.role_category === "core_team" ||
                  offer.role_category === "volunteer");
              return (
                <div
                  key={offer.id}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:px-6"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-[#8B857C]">
                        {offer.reference_code}
                      </span>
                      {offer.status === "accepted" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[10px] font-bold text-[#14532D]">
                          <CheckCircle size={11} weight="duotone" />
                          Signed
                        </span>
                      ) : offer.status === "revoked" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF0EC] px-2.5 py-0.5 text-[10px] font-bold text-[#F05A3E]">
                          <XCircle size={11} weight="duotone" />
                          Revoked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFD866] px-2.5 py-0.5 text-[10px] font-bold text-[#2B2308]">
                          <Clock size={11} weight="duotone" />
                          Pending Signature
                        </span>
                      )}
                      {isCampusManaged && (
                        <span className="rounded-full bg-[#DCEEFF] px-2.5 py-0.5 text-[10px] font-bold text-[#143B66]">
                          Campus Lead Managed
                        </span>
                      )}
                    </div>

                    <p className="font-display text-base font-bold text-[#1A1918]">
                      {offer.recipient_name}{" "}
                      <span className="font-sans text-xs font-medium text-[#5E5A54]">
                        ({offer.recipient_email})
                      </span>
                    </p>
                    <p className="text-xs font-semibold text-[#F05A3E]">
                      {offer.role_title} ·{" "}
                      {offer.leader_groups?.name || "IBM User Group Jalandhar"} ·{" "}
                      {offer.tenure}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewOffer(offer)}
                      className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-white px-3.5 py-1.5 text-xs font-bold text-[#1A1918] transition-colors hover:bg-[#FFD866]"
                    >
                      <Eye size={13} weight="bold" />
                      Preview
                    </button>

                    {offer.status === "accepted" && (
                      <button
                        type="button"
                        onClick={() => void downloadOfferLetterPdf(offer)}
                        className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#DCFCE7] px-3.5 py-1.5 text-xs font-bold text-[#14532D]"
                      >
                        <DownloadSimple size={13} weight="bold" />
                        Download PDF
                      </button>
                    )}

                    {offer.status === "pending" && !isCampusManaged && (
                      <button
                        type="button"
                        disabled={busyId === offer.id}
                        onClick={() => handleRevoke(offer.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#F05A3E]/30 bg-[#FFF0EC] px-3.5 py-1.5 text-xs font-bold text-[#F05A3E] hover:bg-[#F05A3E] hover:text-white disabled:opacity-60"
                      >
                        <Prohibit size={13} weight="bold" />
                        Revoke
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* A4 Offer Letter Preview Modal */}
      {previewOffer && (
        <div
          onClick={() => setPreviewOffer(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1918]/55 p-3 backdrop-blur-xs sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border-[1.5px] border-[#1A1918] bg-[#FAF8F5] shadow-[6px_6px_0px_#1A1918]"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#E8E3D9] bg-white px-5 py-3.5">
              <div>
                <span className="font-mono text-[11px] font-bold text-[#8B857C]">
                  {previewOffer.reference_code}
                </span>
                <h3 className="font-display text-sm font-extrabold text-[#1A1918]">
                  A4 Offer Letter Preview — {previewOffer.recipient_name}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void downloadOfferLetterPdf(previewOffer)}
                  className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#DCFCE7] px-3.5 py-1.5 text-xs font-bold text-[#14532D]"
                >
                  <DownloadSimple size={13} weight="bold" />
                  Download PDF
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewOffer(null)}
                  className="rounded-full border border-[#E5DFD5] bg-white p-1.5 text-[#5E5A54] hover:border-[#1A1918] hover:text-[#1A1918]"
                >
                  <X size={15} weight="bold" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-8">
              <OfferLetterDocument offer={previewOffer} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

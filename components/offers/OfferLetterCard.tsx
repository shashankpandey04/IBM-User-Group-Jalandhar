"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle,
  Clock,
  DownloadSimple,
  FileText,
  PenNib,
  X,
  XCircle,
} from "@phosphor-icons/react";
import SignaturePad from "@/components/offers/SignaturePad";
import { acceptOfferLetterAction } from "@/app/offers/actions";
import { downloadOfferLetterPdf } from "@/lib/offer-pdf";
import type { OfferLetter } from "@/lib/types";

export default function OfferLetterCard({ offer }: { offer: OfferLetter }) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [signedName, setSignedName] = useState(offer.recipient_name);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAccept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      setError("Please confirm acceptance of this appointment.");
      return;
    }
    if (!signatureDataUrl) {
      setError("Please draw your digital signature above.");
      return;
    }

    setSubmitting(true);
    setError(null);
    const res = await acceptOfferLetterAction({
      offerId: offer.id,
      signedName,
      signatureDataUrl,
    });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || "Could not submit signature.");
      return;
    }

    setModalOpen(false);
    router.refresh();
  };

  const statusBadge =
    offer.status === "accepted" ? (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#14532D]/20 bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#14532D]">
        <CheckCircle size={12} weight="duotone" />
        Accepted &amp; Signed
      </span>
    ) : offer.status === "revoked" ? (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#F05A3E]/20 bg-[#FFF0EC] px-2.5 py-0.5 text-[11px] font-bold text-[#F05A3E]">
        <XCircle size={12} weight="duotone" />
        Revoked
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#1A1918] bg-[#FFD866] px-2.5 py-0.5 text-[11px] font-bold text-[#2B2308]">
        <Clock size={12} weight="duotone" />
        Pending Signature
      </span>
    );

  return (
    <>
      <div className="flex flex-col justify-between rounded-2xl border-[1.5px] border-[#1A1918] bg-white p-5 shadow-[3px_3px_0px_#1A1918]">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            {statusBadge}
            <span className="font-mono text-[10px] font-bold text-[#8B857C]">
              {offer.reference_code}
            </span>
          </div>

          <h3 className="mt-3 font-display text-lg font-extrabold text-[#1A1918]">
            {offer.role_title}
          </h3>
          <p className="mt-0.5 text-xs font-semibold text-[#F05A3E]">
            {offer.leader_groups?.name || "IBM User Group Jalandhar"} ·{" "}
            {offer.tenure}
          </p>

          {offer.description && (
            <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#5E5A54]">
              {offer.description}
            </p>
          )}

          <p className="mt-3 text-[11px] text-[#8B857C]">
            Issued by <strong className="text-[#1A1918]">{offer.issuer_name}</strong>{" "}
            ({offer.issuer_title})
          </p>

          {offer.status === "accepted" && offer.signature_data_url && (
            <div className="mt-3 rounded-xl border border-[#E8E3D9] bg-[#FAF8F5] p-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
                Digitally Signed by {offer.signed_name}
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={offer.signature_data_url}
                alt={`Signature of ${offer.signed_name}`}
                className="mt-1 h-10 w-auto object-contain"
              />
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E8E3D9] pt-3.5">
          {offer.status === "pending" && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-4 py-1.5 text-xs font-bold text-white shadow-[2px_2px_0px_#1A1918] transition-all hover:bg-[#D9482D]"
            >
              <PenNib size={13} weight="bold" />
              Review &amp; Sign Offer
            </button>
          )}

          {offer.status === "accepted" && (
            <button
              type="button"
              onClick={() => downloadOfferLetterPdf(offer)}
              className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#DCFCE7] px-4 py-1.5 text-xs font-bold text-[#14532D] shadow-[2px_2px_0px_#1A1918] transition-all hover:-translate-y-0.5"
            >
              <DownloadSimple size={14} weight="bold" />
              Download PDF
            </button>
          )}
        </div>
      </div>

      {/* Sign & Accept Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1918]/50 p-4 backdrop-blur-xs">
          <div className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border-[1.5px] border-[#1A1918] bg-white p-6 shadow-[6px_6px_0px_#1A1918] sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-[#E8E3D9] pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0EC] px-3 py-0.5 text-[11px] font-bold text-[#F05A3E]">
                  <FileText size={12} weight="duotone" />
                  {offer.reference_code}
                </span>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-[#1A1918]">
                  Official Offer Letter
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full border border-[#E5DFD5] p-1.5 text-[#5E5A54] hover:border-[#1A1918] hover:text-[#1A1918]"
              >
                <X size={16} weight="bold" />
              </button>
            </div>

            {/* Letter Preview */}
            <div className="mt-5 space-y-3 rounded-2xl border border-[#E8E3D9] bg-[#FAF8F5] p-5 text-xs leading-relaxed text-[#1A1918]">
              <p>
                Dear <strong>{offer.recipient_name}</strong>,
              </p>
              <p>
                We are delighted to appoint you as{" "}
                <strong>{offer.role_title}</strong> with{" "}
                <strong>
                  {offer.leader_groups?.name || "IBM User Group Jalandhar"}
                </strong>{" "}
                for the <strong>{offer.tenure}</strong> tenure.
              </p>
              {offer.description && (
                <p className="whitespace-pre-line text-[#5E5A54]">
                  {offer.description}
                </p>
              )}
              <p className="text-[#5E5A54]">
                Issued by <strong>{offer.issuer_name}</strong> (
                {offer.issuer_title}).
              </p>
            </div>

            <form onSubmit={handleAccept} className="mt-5 space-y-4">
              {error && (
                <div className="rounded-2xl border border-[#F05A3E]/30 bg-[#FFF0EC] px-4 py-2.5 text-xs font-semibold text-[#F05A3E]">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5E5A54]">
                  Full Name (for Digital Signature)
                </label>
                <input
                  required
                  value={signedName}
                  onChange={(e) => setSignedName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
                />
              </div>

              <SignaturePad onChange={setSignatureDataUrl} />

              <label className="flex items-start gap-2.5 text-xs text-[#5E5A54]">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 rounded accent-[#F05A3E]"
                />
                <span>
                  I accept this appointment and digitally sign this offer letter
                  for <strong>{offer.role_title}</strong>.
                </span>
              </label>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-[#E5DFD5] bg-white px-5 py-2 text-xs font-bold text-[#5E5A54] hover:border-[#1A1918]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-6 py-2.5 text-xs font-bold text-white shadow-[2px_2px_0px_#1A1918] hover:bg-[#D9482D] disabled:opacity-60"
                >
                  <PenNib size={14} weight="bold" />
                  {submitting ? "Signing..." : "Accept & Sign Offer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

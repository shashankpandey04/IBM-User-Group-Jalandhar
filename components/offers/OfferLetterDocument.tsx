import type { OfferLetter } from "@/lib/types";

function formatDate(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso));
}

export default function OfferLetterDocument({
  offer,
}: {
  offer: OfferLetter;
}) {
  const groupLabel = offer.leader_groups?.name;

  return (
    <div className="mx-auto w-full max-w-[700px] border border-[#D8D1C4] bg-white px-7 py-8 text-[#1A1918] shadow-[0_8px_30px_rgba(26,25,24,0.08)] sm:px-12 sm:py-11">
      {/* Official Letterhead */}
      <div className="flex flex-col justify-between gap-4 border-b-2 border-[#1A1918] pb-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/ibmug.png"
            alt="IBM User Group Jalandhar"
            className="h-12 w-auto object-contain"
          />
          <div>
            <p className="font-display text-lg font-extrabold tracking-tight text-[#1A1918]">
              IBM User Group Jalandhar
            </p>
            <p className="text-[11px] font-medium text-[#5E5A54]">
              Official Community Chapter · Jalandhar, Punjab, India
            </p>
          </div>
        </div>

        <div className="text-left font-mono text-[10px] text-[#5E5A54] sm:text-right">
          <p className="font-bold text-[#1A1918]">ibmjalandhar.vercel.app</p>
          <p>Ref: {offer.reference_code}</p>
          <p>Date: {formatDate(offer.created_at)}</p>
        </div>
      </div>

      <div className="h-1 w-24 bg-[#F05A3E]" />

      {/* Recipient Address Block */}
      <div className="mt-7 space-y-0.5 text-xs text-[#1A1918]">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
          To
        </p>
        <p className="font-display text-base font-bold">{offer.recipient_name}</p>
        <p className="text-[#5E5A54]">{offer.recipient_email}</p>
        {offer.institution && (
          <p className="font-medium text-[#5E5A54]">{offer.institution}</p>
        )}
      </div>

      {/* Subject Line */}
      <div className="mt-6 rounded-lg border-l-4 border-[#F05A3E] bg-[#FAF8F5] px-4 py-2.5 text-xs">
        <span className="font-bold uppercase tracking-wider text-[#5E5A54]">
          Subject:{" "}
        </span>
        <span className="font-bold text-[#1A1918]">
          Letter of Appointment — {offer.role_title} ({offer.tenure})
        </span>
      </div>

      {/* Formal Letter Body */}
      <div className="mt-6 space-y-4 text-[13px] leading-[1.7] text-[#1A1918]">
        <p>
          Dear <strong>{offer.recipient_name}</strong>,
        </p>

        <p>
          On behalf of <strong>IBM User Group Jalandhar</strong>, we are
          delighted to offer you the appointment of{" "}
          <strong>{offer.role_title}</strong>
          {groupLabel ? (
            <>
              {" "}
              for our campus chapter, <strong>{groupLabel}</strong>,
            </>
          ) : null}{" "}
          for the <strong>{offer.tenure}</strong> tenure.
        </p>

        <p>
          IBM User Group Jalandhar is an independent, practitioner-led developer
          community dedicated to hands-on learning across AI &amp; watsonx,
          Hybrid Cloud &amp; OpenShift, Quantum Computing &amp; Qiskit, and Open
          Source systems.
        </p>

        {offer.description && (
          <div className="rounded-xl border border-[#E8E3D9] bg-[#FAF8F5] p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5E5A54]">
              Role Scope &amp; Responsibilities
            </p>
            <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-[#1A1918]">
              {offer.description}
            </p>
          </div>
        )}

        <p>
          This is a voluntary community leadership appointment. By accepting and
          digitally signing this letter, you agree to uphold the IBM User Group
          Jalandhar community guidelines, foster an inclusive environment for
          students and developers, and represent the chapter responsibly.
        </p>

        <p>We look forward to building together with you!</p>
      </div>

      {/* Official Dual Signature Block */}
      <div className="mt-10 grid grid-cols-1 gap-8 border-t border-[#E8E3D9] pt-7 sm:grid-cols-2">
        {/* Left: Issuing Authority */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
            For IBM User Group Jalandhar
          </p>
          <div className="mt-6">
            <p className="font-display text-sm font-bold text-[#1A1918]">
              {offer.issuer_name}
            </p>
            <p className="text-xs text-[#5E5A54]">{offer.issuer_title}</p>
            <p className="text-xs font-semibold text-[#F05A3E]">
              IBM User Group Jalandhar
            </p>
          </div>
        </div>

        {/* Right: Recipient Acceptance & Digital Signature */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
            Accepted &amp; Digitally Signed By
          </p>

          {offer.status === "accepted" && offer.signature_data_url ? (
            <div className="mt-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={offer.signature_data_url}
                alt={`Digital signature of ${offer.signed_name}`}
                className="h-12 w-auto object-contain"
              />
              <p className="mt-1 font-display text-sm font-bold text-[#1A1918]">
                {offer.signed_name || offer.recipient_name}
              </p>
              <p className="text-[11px] font-semibold text-[#19472B]">
                Digitally signed on {formatDate(offer.signed_at)}
              </p>
            </div>
          ) : offer.status === "revoked" ? (
            <div className="mt-3 rounded-lg border border-[#da1e28]/30 bg-[#fff1f1] px-3 py-2.5 text-xs font-bold text-[#da1e28]">
              This offer letter was revoked.
            </div>
          ) : (
            <div className="mt-3 rounded-lg border border-dashed border-[#D8D1C4] bg-[#FAF8F5] px-3 py-3 text-xs italic text-[#8B857C]">
              Awaiting recipient digital signature
            </div>
          )}
        </div>
      </div>

      {/* Paper Footer */}
      <div className="mt-10 border-t border-[#E8E3D9] pt-3 text-center font-mono text-[9.5px] text-[#8B857C]">
        IBM User Group Jalandhar · Official Appointment Letter · Ref:{" "}
        {offer.reference_code}
      </div>
    </div>
  );
}

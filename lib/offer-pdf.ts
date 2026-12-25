"use client";

import { jsPDF } from "jspdf";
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

export function downloadOfferLetterPdf(offer: OfferLetter) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 48;
  const contentWidth = pageWidth - margin * 2;

  // Top Coral Header Band
  doc.setFillColor(240, 90, 62); // #F05A3E
  doc.rect(0, 0, pageWidth, 88, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("IBM User Group Jalandhar", margin, 40);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(
    "Official Community Appointment & Offer Letter  |  Jalandhar, Punjab",
    margin,
    60
  );

  // Reference & Issue Date strip
  let y = 122;
  doc.setTextColor(94, 90, 84);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(`REFERENCE: ${offer.reference_code}`, margin, y);
  doc.text(
    `ISSUED: ${formatDate(offer.created_at)}`,
    pageWidth - margin,
    y,
    { align: "right" }
  );

  // Title
  y += 28;
  doc.setTextColor(26, 25, 24);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("Letter of Appointment", margin, y);

  // Recipient Box
  y += 20;
  doc.setFillColor(250, 248, 245);
  doc.setDrawColor(26, 25, 24);
  doc.setLineWidth(1);
  doc.roundedRect(margin, y, contentWidth, 108, 8, 8, "FD");

  const col2X = margin + contentWidth / 2 + 12;
  doc.setFontSize(8.5);
  doc.setTextColor(139, 133, 124);
  doc.setFont("helvetica", "bold");
  doc.text("RECIPIENT", margin + 16, y + 22);
  doc.text("APPOINTED ROLE", col2X, y + 22);

  doc.setFontSize(12);
  doc.setTextColor(26, 25, 24);
  doc.text(offer.recipient_name, margin + 16, y + 40);
  doc.text(offer.role_title, col2X, y + 40);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(94, 90, 84);
  doc.text(offer.recipient_email, margin + 16, y + 56);
  const groupLabel = offer.leader_groups?.name || "IBM User Group Jalandhar";
  doc.text(groupLabel, col2X, y + 56);

  doc.setFontSize(8.5);
  doc.setTextColor(139, 133, 124);
  doc.setFont("helvetica", "bold");
  doc.text("INSTITUTION / ORG", margin + 16, y + 78);
  doc.text("TENURE", col2X, y + 78);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(26, 25, 24);
  doc.text(offer.institution || "Community Chapter", margin + 16, y + 94);
  doc.text(offer.tenure, col2X, y + 94);

  // Body Text
  y += 140;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(26, 25, 24);
  doc.text(`Dear ${offer.recipient_name},`, margin, y);

  y += 22;
  const intro = `We are pleased to appoint you as ${offer.role_title} with ${groupLabel} (IBM User Group Jalandhar) for the ${offer.tenure} tenure. This is a volunteer community leadership appointment dedicated to fostering hands-on learning across AI, Hybrid Cloud, Quantum Computing, and Open Source.`;
  const introLines = doc.splitTextToSize(intro, contentWidth);
  doc.text(introLines, margin, y);
  y += introLines.length * 16 + 14;

  if (offer.description) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.text("Key Responsibilities & Scope:", margin, y);
    y += 16;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    const descLines = doc.splitTextToSize(offer.description, contentWidth);
    doc.text(descLines, margin, y);
    y += descLines.length * 15 + 14;
  }

  const closing =
    "By accepting and digitally signing this offer letter, you agree to uphold the IBM User Group Jalandhar community guidelines, maintain an inclusive and welcoming environment for all builders, and represent the chapter responsibly.";
  const closingLines = doc.splitTextToSize(closing, contentWidth);
  doc.text(closingLines, margin, y);
  y += closingLines.length * 15 + 34;

  // Signature Section
  const sigY = Math.max(y, 560);
  doc.setDrawColor(229, 223, 213);
  doc.line(margin, sigY - 14, pageWidth - margin, sigY - 14);

  // Left: Issuer
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(139, 133, 124);
  doc.text("ISSUED BY", margin, sigY);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(26, 25, 24);
  doc.text(offer.issuer_name, margin, sigY + 28);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(94, 90, 84);
  doc.text(offer.issuer_title, margin, sigY + 44);
  doc.text("IBM User Group Jalandhar", margin, sigY + 58);

  // Right: Recipient Digital Signature
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(139, 133, 124);
  doc.text("ACCEPTED & DIGITALLY SIGNED BY", col2X, sigY);

  if (offer.signature_data_url) {
    try {
      doc.addImage(offer.signature_data_url, "PNG", col2X, sigY + 6, 150, 42);
    } catch {
      // Fallback if signature image cannot be decoded
    }
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(26, 25, 24);
  doc.text(
    offer.signed_name || offer.recipient_name,
    col2X,
    sigY + 62
  );
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(20, 83, 45);
  doc.text(
    offer.status === "accepted" && offer.signed_at
      ? `Digitally signed on ${formatDate(offer.signed_at)}`
      : "Pending recipient signature",
    col2X,
    sigY + 76
  );

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(139, 133, 124);
  doc.text(
    `Verified Digital Offer Letter • ${offer.reference_code} • https://ibmjalandhar.vercel.app`,
    pageWidth / 2,
    doc.internal.pageSize.getHeight() - 32,
    { align: "center" }
  );

  const safeName = offer.recipient_name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  doc.save(`offer-letter-${safeName}-${offer.reference_code}.pdf`);
}

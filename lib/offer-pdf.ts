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

async function loadLogoDataUrl(): Promise<{
  dataUrl: string;
  width: number;
  height: number;
} | null> {
  try {
    const res = await fetch("/ibmug.png");
    if (!res.ok) return null;
    const blob = await res.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    const dims = await new Promise<{ width: number; height: number }>(
      (resolve) => {
        const img = new Image();
        img.onload = () =>
          resolve({
            width: img.naturalWidth || 100,
            height: img.naturalHeight || 100,
          });
        img.onerror = () => resolve({ width: 100, height: 100 });
        img.src = dataUrl;
      }
    );
    return { dataUrl, ...dims };
  } catch {
    return null;
  }
}

export async function downloadOfferLetterPdf(offer: OfferLetter) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 52;
  const contentWidth = pageWidth - margin * 2;

  // Clean White A4 Paper Letterhead with /ibmug.png
  let logoRightX = margin;
  const logo = await loadLogoDataUrl();
  if (logo) {
    const logoH = 38;
    const logoW = (logo.width / logo.height) * logoH;
    doc.addImage(logo.dataUrl, "PNG", margin, 44, logoW, logoH);
    logoRightX = margin + logoW + 12;
  }

  doc.setTextColor(26, 25, 24);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("IBM User Group Jalandhar", logoRightX, 58);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(94, 90, 84);
  doc.text(
    "Official Community Chapter  |  Jalandhar, Punjab, India",
    logoRightX,
    73
  );

  // Right-aligned metadata
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(26, 25, 24);
  doc.text("ibmjalandhar.vercel.app", pageWidth - margin, 54, {
    align: "right",
  });
  doc.setFont("helvetica", "normal");
  doc.setTextColor(94, 90, 84);
  doc.text(`Ref: ${offer.reference_code}`, pageWidth - margin, 67, {
    align: "right",
  });
  doc.text(`Date: ${formatDate(offer.created_at)}`, pageWidth - margin, 79, {
    align: "right",
  });

  // Letterhead divider + coral accent bar
  doc.setDrawColor(26, 25, 24);
  doc.setLineWidth(1.5);
  doc.line(margin, 96, pageWidth - margin, 96);

  doc.setFillColor(240, 90, 62); // #F05A3E
  doc.rect(margin, 96, 84, 3, "F");

  // Recipient Address Block ("To")
  let y = 128;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(139, 133, 124);
  doc.text("TO", margin, y);

  y += 16;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(26, 25, 24);
  doc.text(offer.recipient_name, margin, y);

  y += 14;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(94, 90, 84);
  doc.text(offer.recipient_email, margin, y);

  if (offer.institution) {
    y += 14;
    doc.text(offer.institution, margin, y);
  }

  // Subject Line Box
  y += 22;
  doc.setFillColor(250, 248, 245);
  doc.rect(margin, y, contentWidth, 28, "F");
  doc.setFillColor(240, 90, 62);
  doc.rect(margin, y, 3.5, 28, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(26, 25, 24);
  doc.text(
    `Subject: Letter of Appointment — ${offer.role_title} (${offer.tenure})`,
    margin + 12,
    y + 18
  );

  // Formal Body
  y += 52;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(26, 25, 24);
  doc.text(`Dear ${offer.recipient_name},`, margin, y);

  y += 20;
  const groupPhrase = offer.leader_groups?.name
    ? ` for our campus chapter, ${offer.leader_groups.name},`
    : "";
  const para1 = `On behalf of IBM User Group Jalandhar, we are delighted to offer you the appointment of ${offer.role_title}${groupPhrase} for the ${offer.tenure} tenure.`;
  const para1Lines = doc.splitTextToSize(para1, contentWidth);
  doc.text(para1Lines, margin, y);
  y += para1Lines.length * 15 + 12;

  const para2 =
    "IBM User Group Jalandhar is an independent, practitioner-led developer community dedicated to hands-on learning across AI & watsonx, Hybrid Cloud & OpenShift, Quantum Computing & Qiskit, and Open Source systems.";
  const para2Lines = doc.splitTextToSize(para2, contentWidth);
  doc.text(para2Lines, margin, y);
  y += para2Lines.length * 15 + 12;

  if (offer.description) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Role Scope & Responsibilities:", margin, y);
    y += 15;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const descLines = doc.splitTextToSize(offer.description, contentWidth);
    doc.text(descLines, margin, y);
    y += descLines.length * 14 + 12;
  }

  const para3 =
    "This is a voluntary community leadership appointment. By accepting and digitally signing this letter, you agree to uphold the IBM User Group Jalandhar community guidelines, foster an inclusive environment for students and developers, and represent the chapter responsibly.";
  const para3Lines = doc.splitTextToSize(para3, contentWidth);
  doc.text(para3Lines, margin, y);
  y += para3Lines.length * 15 + 14;

  doc.text("We look forward to building together with you!", margin, y);

  // Signature Block
  const sigY = Math.max(y + 44, 595);
  const col2X = margin + contentWidth / 2 + 16;

  doc.setDrawColor(232, 227, 217);
  doc.setLineWidth(1);
  doc.line(margin, sigY - 16, pageWidth - margin, sigY - 16);

  // Left: Issuing Authority
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(139, 133, 124);
  doc.text("FOR IBM USER GROUP JALANDHAR", margin, sigY);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(26, 25, 24);
  doc.text(offer.issuer_name, margin, sigY + 34);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(94, 90, 84);
  doc.text(offer.issuer_title, margin, sigY + 48);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(240, 90, 62);
  doc.text("IBM User Group Jalandhar", margin, sigY + 62);

  // Right: Recipient Digital Signature
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(139, 133, 124);
  doc.text("ACCEPTED & DIGITALLY SIGNED BY", col2X, sigY);

  if (offer.signature_data_url) {
    try {
      doc.addImage(offer.signature_data_url, "PNG", col2X, sigY + 6, 140, 38);
    } catch {
      // ignore invalid image
    }
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(26, 25, 24);
  doc.text(offer.signed_name || offer.recipient_name, col2X, sigY + 56);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(20, 83, 45);
  doc.text(
    offer.status === "accepted" && offer.signed_at
      ? `Digitally signed on ${formatDate(offer.signed_at)}`
      : "Awaiting recipient digital signature",
    col2X,
    sigY + 70
  );

  // Footer
  doc.setDrawColor(232, 227, 217);
  doc.line(margin, pageHeight - 50, pageWidth - margin, pageHeight - 50);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(139, 133, 124);
  doc.text(
    `IBM User Group Jalandhar · Official Appointment Letter · Ref: ${offer.reference_code}`,
    pageWidth / 2,
    pageHeight - 34,
    { align: "center" }
  );

  const safeName = offer.recipient_name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  doc.save(`offer-letter-${safeName}-${offer.reference_code}.pdf`);
}

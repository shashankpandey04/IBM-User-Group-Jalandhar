"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FilePdf, Trash, UploadSimple } from "@phosphor-icons/react";
import {
  deleteVendorExpenseAction,
  getVendorBillSignedUrlAction,
  saveVendorExpenseAction,
} from "@/app/admin/actions";
import { uploadVendorBill } from "@/lib/storage";
import type {
  PaymentStatus,
  VendorCategory,
  VendorExpense,
} from "@/lib/types";

const CATEGORIES: VendorCategory[] = [
  "Food",
  "Catering",
  "Swag",
  "Printing",
  "AV",
  "Other",
];

function formatInr(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

export default function VendorsManager({
  expenses,
  events,
}: {
  expenses: VendorExpense[];
  events: { id: string; title: string }[];
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [eventId, setEventId] = useState<string>("");
  const [vendorName, setVendorName] = useState("");
  const [category, setCategory] = useState<VendorCategory>("Food");
  const [amountInr, setAmountInr] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("pending");
  const [paidDate, setPaidDate] = useState("");
  const [notes, setNotes] = useState("");
  const [billPath, setBillPath] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalSpend = expenses.reduce((sum, e) => sum + Number(e.amount_inr), 0);
  const totalPaid = expenses
    .filter((e) => e.payment_status === "paid")
    .reduce((sum, e) => sum + Number(e.amount_inr), 0);
  const totalPending = totalSpend - totalPaid;

  const resetForm = () => {
    setEditingId(null);
    setEventId("");
    setVendorName("");
    setCategory("Food");
    setAmountInr("");
    setPaymentStatus("pending");
    setPaidDate("");
    setNotes("");
    setBillPath(null);
  };

  const loadForEdit = (exp: VendorExpense) => {
    setEditingId(exp.id);
    setEventId(exp.event_id ?? "");
    setVendorName(exp.vendor_name);
    setCategory(exp.category);
    setAmountInr(String(exp.amount_inr));
    setPaymentStatus(exp.payment_status);
    setPaidDate(exp.paid_date ?? "");
    setNotes(exp.notes ?? "");
    setBillPath(exp.bill_path);
  };

  const handleBillUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const path = await uploadVendorBill(file);
      setBillPath(path);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleViewBill = async (path: string) => {
    const res = await getVendorBillSignedUrlAction(path);
    if (!res.ok || !res.data) {
      setError(res.error || "Could not open bill");
      return;
    }
    window.open(res.data, "_blank", "noopener,noreferrer");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const res = await saveVendorExpenseAction({
      id: editingId ?? undefined,
      event_id: eventId || null,
      vendor_name: vendorName,
      category,
      amount_inr: Number(amountInr),
      payment_status: paymentStatus,
      paid_date: paidDate || null,
      notes: notes || null,
      bill_path: billPath,
    });
    setSaving(false);
    if (!res.ok) {
      setError(res.error || "Failed to save record");
      return;
    }
    resetForm();
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    const res = await deleteVendorExpenseAction(id);
    if (!res.ok) {
      setError(res.error || "Delete failed");
      return;
    }
    router.refresh();
  };

  return (
    <div className="space-y-8">
      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border-hairline bg-surface p-5">
          <span className="meta-label text-[10px] text-ink-subtle">
            Total Spend
          </span>
          <p className="mt-2 font-display text-2xl font-bold text-ink">
            {formatInr(totalSpend)}
          </p>
        </div>
        <div className="rounded-2xl border border-border-hairline bg-surface p-5">
          <span className="meta-label text-[10px] text-track-oss">Paid</span>
          <p className="mt-2 font-display text-2xl font-bold text-track-oss">
            {formatInr(totalPaid)}
          </p>
        </div>
        <div className="rounded-2xl border border-border-hairline bg-surface p-5">
          <span className="meta-label text-[10px] text-track-cloud">
            Pending
          </span>
          <p className="mt-2 font-display text-2xl font-bold text-track-cloud">
            {formatInr(totalPending)}
          </p>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-border-hairline bg-surface p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-ink">
            {editingId ? "Edit Expense" : "Log Vendor / Reimbursement Bill"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-medium text-ink-muted hover:text-ink"
            >
              Cancel Edit
            </button>
          )}
        </div>

        {error && (
          <div className="rounded-xl border border-track-cloud/30 bg-track-cloud-soft px-4 py-3 text-xs font-medium text-track-cloud">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <select
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          >
            <option value="">General / Unlinked Event</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title}
              </option>
            ))}
          </select>

          <input
            required
            placeholder="Vendor Name"
            value={vendorName}
            onChange={(e) => setVendorName(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as VendorCategory)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <input
            required
            type="number"
            step="0.01"
            min="0"
            placeholder="Amount (₹ INR)"
            value={amountInr}
            onChange={(e) => setAmountInr(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          />

          <select
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          >
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
          </select>

          {paymentStatus === "paid" && (
            <input
              type="date"
              value={paidDate}
              onChange={(e) => setPaidDate(e.target.value)}
              className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
            />
          )}
        </div>

        <input
          placeholder="Notes (invoice number, UPI ref, attendee count...)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border-hairline bg-canvas px-4 py-2 text-xs font-medium text-ink hover:border-cobalt">
            <UploadSimple size={15} weight="bold" />
            {uploading
              ? "Uploading to private bucket..."
              : "Upload Bill (PDF / Image)"}
            <input
              type="file"
              accept=".pdf,image/*"
              onChange={handleBillUpload}
              className="hidden"
            />
          </label>
          {billPath && (
            <span className="font-mono text-xs text-track-oss">
              Bill attached ({billPath.split("/").pop()})
            </span>
          )}

          <button
            type="submit"
            disabled={saving || uploading}
            className="rounded-full bg-cobalt px-6 py-2.5 text-xs font-medium text-white hover:bg-cobalt-hover disabled:opacity-60"
          >
            {saving ? "Saving..." : editingId ? "Update Record" : "Add Expense"}
          </button>
        </div>
      </form>

      {/* Expenses List */}
      <div className="space-y-3">
        {expenses.map((exp) => (
          <div
            key={exp.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-hairline bg-surface p-5"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="meta-label text-[10px] text-cobalt">
                  {exp.category}
                </span>
                <span
                  className={`meta-label rounded-full px-2.5 py-0.5 text-[10px] ${
                    exp.payment_status === "paid"
                      ? "bg-track-oss-soft text-track-oss"
                      : "bg-track-cloud-soft text-track-cloud"
                  }`}
                >
                  {exp.payment_status}
                </span>
                {exp.events?.title && (
                  <span className="text-xs text-ink-muted">
                    • {exp.events.title}
                  </span>
                )}
              </div>

              <h3 className="mt-1 font-display text-lg font-bold text-ink">
                {exp.vendor_name} — {formatInr(Number(exp.amount_inr))}
              </h3>
              {exp.notes && (
                <p className="text-xs text-ink-muted">{exp.notes}</p>
              )}
            </div>

            <div className="flex items-center gap-2">
              {exp.bill_path && (
                <button
                  type="button"
                  onClick={() => handleViewBill(exp.bill_path!)}
                  className="inline-flex items-center gap-1 rounded-full border border-border-hairline bg-canvas px-3.5 py-1.5 text-xs font-medium text-ink hover:border-cobalt"
                >
                  <FilePdf size={14} weight="duotone" className="text-cobalt" />
                  View Bill
                </button>
              )}
              <button
                type="button"
                onClick={() => loadForEdit(exp)}
                className="rounded-full border border-border-hairline bg-canvas px-3.5 py-1.5 text-xs font-medium text-ink hover:border-cobalt"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(exp.id)}
                className="rounded-full border border-track-cloud/30 bg-track-cloud-soft p-2 text-track-cloud"
              >
                <Trash size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle,
  FileArrowUp,
  PaperPlaneTilt,
  X,
} from "@phosphor-icons/react";
import { submitApplicationAction } from "@/app/apply/actions";
import { uploadApplicationFile } from "@/lib/storage";
import { TRACK_LIST } from "@/lib/tracks";
import type {
  ApplicationFormType,
  FormFieldSpec,
  TrackId,
} from "@/lib/types";

export default function ApplyFormClient({
  formType,
  fields,
  includeTrack,
}: {
  formType: ApplicationFormType;
  fields: FormFieldSpec[];
  includeTrack: boolean;
}) {
  const router = useRouter();
  const [track, setTrack] = useState<TrackId>("ai");
  const [values, setValues] = useState<Record<string, string>>({});
  const [fileNames, setFileNames] = useState<Record<string, string>>({});
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [dragActiveField, setDragActiveField] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (fieldName: string, file: File) => {
    setUploadingField(fieldName);
    setError(null);
    try {
      const publicUrl = await uploadApplicationFile(file);
      setValues((prev) => ({ ...prev, [fieldName]: publicUrl }));
      setFileNames((prev) => ({ ...prev, [fieldName]: file.name }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "File upload failed.");
    } finally {
      setUploadingField(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validate required file upload fields
    for (const field of fields) {
      if (field.type === "file" && field.required && !values[field.name]) {
        setError(`Please upload a file for "${field.label}".`);
        return;
      }
    }

    setSubmitting(true);

    const res = await submitApplicationAction({
      formType,
      track: includeTrack ? track : null,
      payload: values,
    });

    if (!res.ok) {
      setError(res.error || "Submission failed.");
      setSubmitting(false);
      return;
    }

    router.push("/dashboard?submitted=1");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-2xl border border-[#da1e28]/30 bg-[#fff1f1] px-4 py-3 text-xs font-semibold text-[#da1e28]">
          {error}
        </div>
      )}

      {includeTrack && (
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#5E5A54]">
            Primary Technical Track
          </label>
          <select
            value={track}
            onChange={(e) => setTrack(e.target.value as TrackId)}
            className="mt-2 w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
          >
            {TRACK_LIST.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {fields.map((field) => (
        <div key={field.name}>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#5E5A54]">
            {field.label}
            {field.required !== false && (
              <span className="ml-1 text-[#F05A3E]">*</span>
            )}
          </label>

          {field.type === "textarea" ? (
            <textarea
              required={field.required}
              rows={4}
              placeholder={field.placeholder}
              value={values[field.name] ?? ""}
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  [field.name]: e.target.value,
                }))
              }
              className="mt-2 w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1A1918] placeholder:text-[#8B857C] focus:border-[#F05A3E] focus:outline-none"
            />
          ) : field.type === "select" ? (
            <select
              required={field.required}
              value={values[field.name] ?? ""}
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  [field.name]: e.target.value,
                }))
              }
              className="mt-2 w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
            >
              <option value="">
                {field.placeholder || "Select an option"}
              </option>
              {(field.options ?? []).map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          ) : field.type === "file" ? (
            <div className="mt-2">
              {values[field.name] ? (
                <div className="flex items-center justify-between gap-3 rounded-2xl border-[1.5px] border-[#19472B]/30 bg-[#D7F0E0] px-4 py-3 text-xs font-bold text-[#19472B]">
                  <span className="inline-flex min-w-0 items-center gap-2 truncate">
                    <CheckCircle size={16} weight="duotone" className="shrink-0" />
                    <span className="truncate">
                      {fileNames[field.name] || "File uploaded"}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setValues((prev) => {
                        const copy = { ...prev };
                        delete copy[field.name];
                        return copy;
                      });
                      setFileNames((prev) => {
                        const copy = { ...prev };
                        delete copy[field.name];
                        return copy;
                      });
                    }}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#1A1918]"
                  >
                    <X size={12} weight="bold" />
                    Remove
                  </button>
                </div>
              ) : (
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActiveField(field.name);
                  }}
                  onDragLeave={() => setDragActiveField(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActiveField(null);
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleFileUpload(field.name, file);
                  }}
                  className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-[1.5px] border-dashed px-4 py-6 text-center transition-colors ${
                    dragActiveField === field.name
                      ? "border-[#F05A3E] bg-[#FFF0EC]"
                      : "border-[#1A1918]/25 bg-[#FAF8F5] hover:border-[#F05A3E]"
                  }`}
                >
                  <FileArrowUp
                    size={22}
                    weight="duotone"
                    className="text-[#F05A3E]"
                  />
                  <span className="text-xs font-bold text-[#1A1918]">
                    {uploadingField === field.name
                      ? "Uploading file..."
                      : "Drag & drop your file here, or click to browse"}
                  </span>
                  <span className="font-mono text-[10px] text-[#8B857C]">
                    {field.accept || ".pdf, .png, .jpg, .webp"} · Max 10MB
                  </span>
                  <input
                    type="file"
                    accept={field.accept || ".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx"}
                    disabled={uploadingField === field.name}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(field.name, file);
                    }}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          ) : (
            <input
              type={field.type ?? "text"}
              required={field.required}
              placeholder={field.placeholder}
              value={values[field.name] ?? ""}
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  [field.name]: e.target.value,
                }))
              }
              className="mt-2 w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1A1918] placeholder:text-[#8B857C] focus:border-[#F05A3E] focus:outline-none"
            />
          )}
        </div>
      ))}

      <button
        type="submit"
        disabled={submitting || uploadingField !== null}
        className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-6 py-3 text-sm font-bold text-white shadow-[3px_3px_0px_#1A1918] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#D9482D] disabled:opacity-60"
      >
        <PaperPlaneTilt size={16} weight="bold" />
        {submitting ? "Submitting..." : "Submit Application"}
      </button>
    </form>
  );
}

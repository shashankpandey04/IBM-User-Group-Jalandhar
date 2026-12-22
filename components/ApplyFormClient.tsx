"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PaperPlaneTilt } from "@phosphor-icons/react";
import { submitApplicationAction } from "@/app/apply/actions";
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
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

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
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-xl border border-track-cloud/30 bg-track-cloud-soft px-4 py-3 text-xs font-medium text-track-cloud">
          {error}
        </div>
      )}

      {includeTrack && (
        <div>
          <label className="meta-label block text-ink-muted">
            Primary Technical Track
          </label>
          <select
            value={track}
            onChange={(e) => setTrack(e.target.value as TrackId)}
            className="mt-2 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink focus:border-cobalt focus:outline-none"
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
          <label className="meta-label block text-ink-muted">
            {field.label}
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
              className="mt-2 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-cobalt focus:outline-none"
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
              className="mt-2 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink focus:border-cobalt focus:outline-none"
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
              className="mt-2 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-cobalt focus:outline-none"
            />
          )}
        </div>
      ))}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 rounded-full bg-cobalt px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-cobalt-hover disabled:opacity-60"
      >
        <PaperPlaneTilt size={16} weight="bold" />
        {submitting ? "Submitting..." : "Submit Application"}
      </button>
    </form>
  );
}

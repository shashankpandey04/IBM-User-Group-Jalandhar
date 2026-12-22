"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle,
  PencilSimple,
  Plus,
  Trash,
} from "@phosphor-icons/react";
import {
  deleteFormConfigAction,
  saveFormConfigAction,
} from "@/app/admin/actions";
import type {
  ApplicationFormConfig,
  FormFieldSpec,
  FormFieldType,
  UserRole,
} from "@/lib/types";

const ALL_ROLES: UserRole[] = ["member", "campus_lead", "track_lead", "admin"];

export default function FormsManager({
  forms,
}: {
  forms: ApplicationFormConfig[];
}) {
  const router = useRouter();
  const creatorRef = useRef<HTMLFormElement>(null);

  const [isEdit, setIsEdit] = useState(false);
  const [type, setType] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isOpen, setIsOpen] = useState(true);
  const [showOnPublic, setShowOnPublic] = useState(true);
  const [showOnDashboard, setShowOnDashboard] = useState(false);
  const [includeTrack, setIncludeTrack] = useState(true);
  const [allowedRoles, setAllowedRoles] = useState<UserRole[]>([
    "member",
    "campus_lead",
    "admin",
  ]);
  const [fields, setFields] = useState<FormFieldSpec[]>([
    {
      name: "summary",
      label: "Proposal / Application Details",
      type: "textarea",
      placeholder: "Share details...",
      required: true,
    },
  ]);

  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resetCreator = () => {
    setIsEdit(false);
    setType("");
    setTitle("");
    setDescription("");
    setIsOpen(true);
    setShowOnPublic(true);
    setShowOnDashboard(false);
    setIncludeTrack(true);
    setAllowedRoles(["member", "campus_lead", "admin"]);
    setFields([
      {
        name: "summary",
        label: "Proposal / Application Details",
        type: "textarea",
        placeholder: "Share details...",
        required: true,
      },
    ]);
  };

  const loadForEdit = (f: ApplicationFormConfig) => {
    setIsEdit(true);
    setType(f.type);
    setTitle(f.title);
    setDescription(f.description);
    setIsOpen(f.is_open);
    setShowOnPublic(f.show_on_public);
    setShowOnDashboard(f.show_on_dashboard);
    setIncludeTrack(f.include_track);
    setAllowedRoles(f.allowed_roles);
    setFields(Array.isArray(f.fields) ? f.fields : []);
    setNotice(null);
    setError(null);
    creatorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleRole = (role: UserRole) => {
    setAllowedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const addField = () => {
    setFields((prev) => [
      ...prev,
      {
        name: `field_${prev.length + 1}`,
        label: "",
        type: "text",
        placeholder: "",
        required: true,
      },
    ]);
  };

  const updateField = (idx: number, patch: Partial<FormFieldSpec>) => {
    setFields((prev) =>
      prev.map((f, i) => {
        if (i !== idx) return f;
        const next = { ...f, ...patch };
        if (patch.label !== undefined && !isEdit) {
          next.name = patch.label
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "_")
            .replace(/(^_|_$)/g, "");
        }
        return next;
      })
    );
  };

  const moveField = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= fields.length) return;
    const copy = [...fields];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setFields(copy);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    const sanitizedFields = fields
      .filter((f) => f.label.trim())
      .map((f, i) => ({
        ...f,
        name:
          f.name
            ?.trim()
            .toLowerCase()
            .replace(/[^a-z0-9_]+/g, "_") || `field_${i + 1}`,
        label: f.label.trim(),
      }));

    const res = await saveFormConfigAction({
      isEdit,
      type,
      title,
      description,
      is_open: isOpen,
      show_on_public: showOnPublic,
      show_on_dashboard: showOnDashboard,
      include_track: includeTrack,
      allowed_roles: allowedRoles,
      fields: sanitizedFields,
    });

    setSaving(false);
    if (!res.ok) {
      setError(res.error || "Failed to save application form");
      return;
    }

    setNotice(
      isEdit ? `Updated "${title}".` : `Created new application "${title}".`
    );
    resetCreator();
    router.refresh();
  };

  const handleDelete = async (formType: string) => {
    const res = await deleteFormConfigAction(formType);
    if (!res.ok) {
      setError(res.error || "Failed to delete form");
      return;
    }
    if (type === formType) resetCreator();
    router.refresh();
  };

  return (
    <div className="space-y-8">
      {error && (
        <div className="rounded-xl border border-track-cloud/30 bg-track-cloud-soft px-4 py-3 text-xs font-medium text-track-cloud">
          {error}
        </div>
      )}

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-track-oss/30 bg-track-oss-soft px-4 py-3 text-xs font-medium text-track-oss">
          <CheckCircle size={15} weight="duotone" />
          {notice}
        </div>
      )}

      {/* Application Creator Form */}
      <form
        ref={creatorRef}
        onSubmit={handleSave}
        className={`space-y-5 rounded-2xl border bg-surface p-6 ${
          isEdit ? "border-cobalt" : "border-border-hairline"
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="meta-label text-cobalt">Application Creator</span>
            <h2 className="mt-1 font-display text-lg font-bold text-ink">
              {isEdit ? `Editing Form: ${type}` : "Create New Application Form"}
            </h2>
          </div>
          {isEdit && (
            <button
              type="button"
              onClick={resetCreator}
              className="text-xs font-medium text-ink-muted hover:text-ink"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="meta-label block text-ink-muted">
              Form Title
            </label>
            <input
              required
              placeholder="e.g. Mentor Application"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label className="meta-label block text-ink-muted">
              Form Slug / Type
            </label>
            <input
              required
              disabled={isEdit}
              placeholder="e.g. mentor_apply"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2 font-mono text-sm text-ink disabled:opacity-60"
            />
          </div>
        </div>

        <div>
          <label className="meta-label block text-ink-muted">Description</label>
          <textarea
            required
            rows={2}
            placeholder="Describe who should apply and what happens next."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2 text-sm text-ink"
          />
        </div>

        {/* Visibility & Eligibility Toggles */}
        <div className="grid grid-cols-1 gap-4 rounded-xl border border-border-hairline bg-canvas p-4 sm:grid-cols-2">
          <div className="space-y-2">
            <span className="meta-label block text-[10px] text-ink-subtle">
              Status &amp; Placement
            </span>
            <label className="flex items-center gap-2 text-xs text-ink">
              <input
                type="checkbox"
                checked={isOpen}
                onChange={(e) => setIsOpen(e.target.checked)}
              />
              Open for Submissions
            </label>
            <label className="flex items-center gap-2 text-xs text-ink">
              <input
                type="checkbox"
                checked={showOnPublic}
                onChange={(e) => setShowOnPublic(e.target.checked)}
              />
              Visible on Public /apply Page
            </label>
            <label className="flex items-center gap-2 text-xs text-ink">
              <input
                type="checkbox"
                checked={showOnDashboard}
                onChange={(e) => setShowOnDashboard(e.target.checked)}
              />
              Visible on User Dashboard (for allowed roles)
            </label>
            <label className="flex items-center gap-2 text-xs text-ink">
              <input
                type="checkbox"
                checked={includeTrack}
                onChange={(e) => setIncludeTrack(e.target.checked)}
              />
              Include Technical Track Selector
            </label>
          </div>

          <div>
            <span className="meta-label block text-[10px] text-ink-subtle">
              Allowed Roles
            </span>
            <div className="mt-2 flex flex-wrap gap-3">
              {ALL_ROLES.map((r) => (
                <label
                  key={r}
                  className="inline-flex items-center gap-1.5 text-xs text-ink"
                >
                  <input
                    type="checkbox"
                    checked={allowedRoles.includes(r)}
                    onChange={() => toggleRole(r)}
                  />
                  <span className="font-mono">{r}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Dynamic Field Builder */}
        <div className="space-y-3 border-t border-border-hairline pt-4">
          <div className="flex items-center justify-between">
            <span className="meta-label text-ink-muted">
              Form Fields ({fields.length})
            </span>
            <button
              type="button"
              onClick={addField}
              className="inline-flex items-center gap-1 rounded-full border border-border-hairline bg-canvas px-3 py-1 text-xs font-medium text-ink hover:border-cobalt"
            >
              <Plus size={12} weight="bold" />
              Add Field
            </button>
          </div>

          {fields.map((field, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-2 rounded-xl border border-border-hairline bg-canvas p-3 sm:grid-cols-12 sm:items-center"
            >
              <input
                required
                placeholder="Label (e.g. College Name)"
                value={field.label}
                onChange={(e) => updateField(idx, { label: e.target.value })}
                className="rounded-lg border border-border-hairline bg-surface px-2.5 py-1.5 text-xs text-ink sm:col-span-3"
              />
              <input
                required
                placeholder="key_name"
                value={field.name}
                onChange={(e) => updateField(idx, { name: e.target.value })}
                className="rounded-lg border border-border-hairline bg-surface px-2.5 py-1.5 font-mono text-xs text-ink sm:col-span-2"
              />
              <select
                value={field.type}
                onChange={(e) =>
                  updateField(idx, { type: e.target.value as FormFieldType })
                }
                className="rounded-lg border border-border-hairline bg-surface px-2.5 py-1.5 text-xs text-ink sm:col-span-2"
              >
                <option value="text">Text</option>
                <option value="textarea">Textarea</option>
                <option value="url">URL</option>
                <option value="number">Number</option>
                <option value="select">Select</option>
              </select>
              <input
                placeholder={
                  field.type === "select"
                    ? "Options (comma-separated)"
                    : "Placeholder"
                }
                value={
                  field.type === "select"
                    ? (field.options ?? []).join(", ")
                    : (field.placeholder ?? "")
                }
                onChange={(e) =>
                  field.type === "select"
                    ? updateField(idx, {
                        options: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    : updateField(idx, { placeholder: e.target.value })
                }
                className="rounded-lg border border-border-hairline bg-surface px-2.5 py-1.5 text-xs text-ink sm:col-span-3"
              />
              <div className="flex items-center justify-end gap-1 sm:col-span-2">
                <label className="mr-1 inline-flex items-center gap-1 text-[10px] text-ink-muted">
                  <input
                    type="checkbox"
                    checked={field.required ?? true}
                    onChange={(e) =>
                      updateField(idx, { required: e.target.checked })
                    }
                  />
                  Req
                </label>
                <button
                  type="button"
                  onClick={() => moveField(idx, -1)}
                  className="rounded border border-border-hairline bg-surface p-1 text-ink-muted"
                >
                  <ArrowUp size={11} />
                </button>
                <button
                  type="button"
                  onClick={() => moveField(idx, 1)}
                  className="rounded border border-border-hairline bg-surface p-1 text-ink-muted"
                >
                  <ArrowDown size={11} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFields((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="rounded border border-border-hairline bg-surface p-1 text-track-cloud"
                >
                  <Trash size={11} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-cobalt px-6 py-2.5 text-xs font-medium text-white hover:bg-cobalt-hover disabled:opacity-60"
        >
          {saving
            ? "Saving..."
            : isEdit
              ? "Update Application Form"
              : "Create Application Form"}
        </button>
      </form>

      {/* Existing Forms List */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {forms.map((f) => (
          <div
            key={f.type}
            className={`flex flex-col justify-between rounded-2xl border bg-surface p-5 ${
              type === f.type && isEdit
                ? "border-cobalt"
                : "border-border-hairline"
            }`}
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="meta-label text-[10px] text-cobalt">
                  {f.type}
                </span>
                <span
                  className={`meta-label rounded-full px-2 py-0.5 text-[10px] ${
                    f.is_open
                      ? "bg-track-oss-soft text-track-oss"
                      : "bg-status-closed-bg text-status-closed-text"
                  }`}
                >
                  {f.is_open ? "Open" : "Closed"}
                </span>
                {f.show_on_public && (
                  <span className="meta-label rounded-full border border-border-hairline bg-canvas px-2 py-0.5 text-[10px] text-ink-muted">
                    Public /apply
                  </span>
                )}
                {f.show_on_dashboard && (
                  <span className="meta-label rounded-full border border-border-hairline bg-canvas px-2 py-0.5 text-[10px] text-ink-muted">
                    Dashboard
                  </span>
                )}
              </div>

              <h3 className="mt-2 font-display text-lg font-bold text-ink">
                {f.title}
              </h3>
              <p className="mt-1 text-xs text-ink-muted">{f.description}</p>
              <p className="mt-2 font-mono text-[10px] text-ink-subtle">
                Roles: {f.allowed_roles.join(", ")} •{" "}
                {Array.isArray(f.fields) ? f.fields.length : 0} fields
              </p>
            </div>

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-border-hairline pt-3">
              <button
                type="button"
                onClick={() => loadForEdit(f)}
                className="inline-flex items-center gap-1 rounded-full border border-border-hairline bg-canvas px-3.5 py-1.5 text-xs font-medium text-ink hover:border-cobalt hover:text-cobalt"
              >
                <PencilSimple size={12} />
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(f.type)}
                className="rounded-full border border-track-cloud/30 bg-track-cloud-soft px-3.5 py-1.5 text-xs font-medium text-track-cloud"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

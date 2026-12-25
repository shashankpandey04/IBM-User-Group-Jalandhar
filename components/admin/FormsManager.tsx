"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle,
  Copy,
  DotsSixVertical,
  Eye,
  FileArrowUp,
  LinkSimple,
  ListBullets,
  Lock,
  MagnifyingGlass,
  NumberSquareOne,
  PencilSimple,
  Plus,
  TextAa,
  TextAlignLeft,
  Trash,
  X,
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

interface BuilderField extends FormFieldSpec {
  _uid: string;
}

const FIELD_PRESETS: {
  type: FormFieldType;
  label: string;
  defaultLabel: string;
  icon: typeof TextAa;
}[] = [
  { type: "text", label: "Short Text", defaultLabel: "Short Answer", icon: TextAa },
  {
    type: "textarea",
    label: "Long Text",
    defaultLabel: "Detailed Response",
    icon: TextAlignLeft,
  },
  {
    type: "select",
    label: "Dropdown",
    defaultLabel: "Select Option",
    icon: ListBullets,
  },
  {
    type: "file",
    label: "File Upload",
    defaultLabel: "Resume / Supporting Document",
    icon: FileArrowUp,
  },
  { type: "url", label: "URL Link", defaultLabel: "Portfolio / GitHub URL", icon: LinkSimple },
  {
    type: "number",
    label: "Number",
    defaultLabel: "Expected Attendees",
    icon: NumberSquareOne,
  },
];

function makeUid() {
  return Math.random().toString(36).slice(2, 10);
}

function toBuilderFields(raw: FormFieldSpec[]): BuilderField[] {
  return raw.map((f) => ({ ...f, _uid: makeUid() }));
}

export default function FormsManager({
  forms,
}: {
  forms: ApplicationFormConfig[];
}) {
  const router = useRouter();
  const studioRef = useRef<HTMLDivElement>(null);

  const [search, setSearch] = useState("");
  const [isEdit, setIsEdit] = useState(false);
  const [typeTouched, setTypeTouched] = useState(false);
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
  const [fields, setFields] = useState<BuilderField[]>(() =>
    toBuilderFields([
      {
        name: "summary",
        label: "Proposal / Application Details",
        type: "textarea",
        placeholder: "Share details...",
        required: true,
      },
    ])
  );

  // Drag-and-drop state
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filteredForms = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return forms;
    return forms.filter(
      (f) =>
        f.title.toLowerCase().includes(q) ||
        f.type.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q)
    );
  }, [forms, search]);

  const resetCreator = () => {
    setIsEdit(false);
    setTypeTouched(false);
    setType("");
    setTitle("");
    setDescription("");
    setIsOpen(true);
    setShowOnPublic(true);
    setShowOnDashboard(false);
    setIncludeTrack(true);
    setAllowedRoles(["member", "campus_lead", "admin"]);
    setFields(
      toBuilderFields([
        {
          name: "summary",
          label: "Proposal / Application Details",
          type: "textarea",
          placeholder: "Share details...",
          required: true,
        },
      ])
    );
  };

  const loadForEdit = (f: ApplicationFormConfig, duplicate = false) => {
    setIsEdit(!duplicate);
    setTypeTouched(true);
    setType(duplicate ? `${f.type}_copy` : f.type);
    setTitle(duplicate ? `${f.title} (Copy)` : f.title);
    setDescription(f.description);
    setIsOpen(f.is_open);
    setShowOnPublic(f.show_on_public);
    setShowOnDashboard(f.show_on_dashboard);
    setIncludeTrack(f.include_track);
    setAllowedRoles(f.allowed_roles);
    setFields(toBuilderFields(Array.isArray(f.fields) ? f.fields : []));
    setNotice(null);
    setError(null);
    studioRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!isEdit && !typeTouched) {
      setType(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "_")
          .replace(/(^_|_$)/g, "")
      );
    }
  };

  const toggleRole = (role: UserRole) => {
    setAllowedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const addFieldPreset = (preset: (typeof FIELD_PRESETS)[number]) => {
    setFields((prev) => [
      ...prev,
      {
        _uid: makeUid(),
        name: `${preset.type}_${prev.length + 1}`,
        label: preset.defaultLabel,
        type: preset.type,
        placeholder:
          preset.type === "file" ? "PDF, PNG, JPG up to 10MB" : "",
        accept:
          preset.type === "file" ? ".pdf,.png,.jpg,.jpeg,.webp" : undefined,
        options:
          preset.type === "select" ? ["Option 1", "Option 2"] : undefined,
        required: true,
      },
    ]);
  };

  const updateField = (idx: number, patch: Partial<FormFieldSpec>) => {
    setFields((prev) =>
      prev.map((f, i) => {
        if (i !== idx) return f;
        const next: BuilderField = { ...f, ...patch };
        if (patch.label !== undefined && !isEdit) {
          next.name =
            patch.label
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "_")
              .replace(/(^_|_$)/g, "") || `field_${i + 1}`;
        }
        if (patch.type === "file" && !next.accept) {
          next.accept = ".pdf,.png,.jpg,.jpeg,.webp";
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

  const removeField = (idx: number) => {
    setFields((prev) => prev.filter((_, i) => i !== idx));
  };

  // HTML5 Drag & Drop handlers
  const handleDragStart = (idx: number) => {
    setDragIndex(idx);
  };

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    if (dragOverIndex !== idx) {
      setDragOverIndex(idx);
    }
  };

  const handleDrop = (e: React.DragEvent, dropIdx: number) => {
    e.preventDefault();
    if (dragIndex === null || dragIndex === dropIdx) {
      setDragIndex(null);
      setDragOverIndex(null);
      return;
    }
    const copy = [...fields];
    const [moved] = copy.splice(dragIndex, 1);
    copy.splice(dropIdx, 0, moved);
    setFields(copy);
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    const sanitizedFields: FormFieldSpec[] = fields
      .filter((f) => f.label.trim())
      .map((f, i) => ({
        name:
          f.name
            ?.trim()
            .toLowerCase()
            .replace(/[^a-z0-9_]+/g, "_") || `field_${i + 1}`,
        label: f.label.trim(),
        type: f.type,
        placeholder: f.placeholder?.trim() || undefined,
        required: f.required ?? true,
        options: f.type === "select" ? f.options ?? [] : undefined,
        accept: f.type === "file" ? f.accept?.trim() || ".pdf,.png,.jpg,.jpeg,.webp" : undefined,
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
        <div className="rounded-2xl border border-[#da1e28]/30 bg-[#fff1f1] px-4 py-3 text-xs font-semibold text-[#da1e28]">
          {error}
        </div>
      )}

      {notice && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#19472B]/30 bg-[#D7F0E0] px-4 py-3 text-xs font-bold text-[#19472B]">
          <CheckCircle size={15} weight="duotone" />
          {notice}
        </div>
      )}

      {/* Existing Forms Directory */}
      <div className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full max-w-sm">
            <MagnifyingGlass
              size={15}
              weight="bold"
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#5E5A54]"
            />
            <input
              type="search"
              placeholder="Search existing forms..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-full border-[1.5px] border-[#E5DFD5] bg-white py-2 pr-4 pl-9 text-xs text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              resetCreator();
              studioRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
            }}
            className="inline-flex w-fit items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#FFD866] px-4 py-2 text-xs font-bold text-[#2B2308] shadow-[2px_2px_0px_#1A1918]"
          >
            <Plus size={14} weight="bold" />
            New Application Form
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredForms.map((f) => (
            <div
              key={f.type}
              className={`flex flex-col justify-between rounded-2xl border-[1.5px] bg-white p-5 transition-all hover:border-[#1A1918] ${
                isEdit && type === f.type
                  ? "border-[#F05A3E] shadow-[3px_3px_0px_#1A1918]"
                  : "border-[#E5DFD5]"
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      f.is_open
                        ? "bg-[#D7F0E0] text-[#19472B]"
                        : "bg-[#FAF8F5] text-[#5E5A54]"
                    }`}
                  >
                    {f.is_open ? (
                      <CheckCircle size={11} weight="duotone" />
                    ) : (
                      <Lock size={11} weight="duotone" />
                    )}
                    {f.is_open ? "Open" : "Closed"}
                  </span>
                  <span className="font-mono text-[10px] font-bold text-[#8B857C]">
                    /{f.type}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-base font-extrabold text-[#1A1918]">
                  {f.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-[#5E5A54]">
                  {f.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-semibold">
                  {f.show_on_public && (
                    <span className="rounded-full bg-[#DCEEFF] px-2 py-0.5 text-[#143B66]">
                      Public /apply
                    </span>
                  )}
                  {f.show_on_dashboard && (
                    <span className="rounded-full bg-[#E8E0FF] px-2 py-0.5 text-[#382273]">
                      Dashboard
                    </span>
                  )}
                  <span className="rounded-full bg-[#FAF8F5] px-2 py-0.5 text-[#5E5A54]">
                    {Array.isArray(f.fields) ? f.fields.length : 0} fields
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E8E3D9] pt-3">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => loadForEdit(f, false)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD5] bg-[#FAF8F5] px-3 py-1 text-[11px] font-bold text-[#1A1918] hover:border-[#1A1918]"
                  >
                    <PencilSimple size={11} />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => loadForEdit(f, true)}
                    title="Duplicate form"
                    className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD5] bg-[#FAF8F5] px-2.5 py-1 text-[11px] font-bold text-[#5E5A54] hover:border-[#1A1918] hover:text-[#1A1918]"
                  >
                    <Copy size={11} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(f.type)}
                  className="rounded-full border border-[#da1e28]/30 bg-[#fff1f1] p-1.5 text-[#da1e28] hover:bg-[#da1e28] hover:text-white"
                  title="Delete form"
                >
                  <Trash size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Two-Column Application Studio (Builder + Live Preview) */}
      <div
        ref={studioRef}
        className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
      >
        {/* Left 7 Cols: Studio Builder */}
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-3xl border-[1.5px] border-[#1A1918] bg-white p-6 shadow-[4px_4px_0px_#1A1918] lg:col-span-7"
        >
          <div className="flex items-center justify-between border-b border-[#E8E3D9] pb-4">
            <div>
              <span className="inline-flex rounded-full bg-[#FFF0EC] px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F05A3E]">
                Form Studio
              </span>
              <h2 className="mt-1.5 font-display text-lg font-extrabold text-[#1A1918]">
                {isEdit
                  ? `Editing: ${title || type}`
                  : "Create New Application Form"}
              </h2>
            </div>
            {isEdit && (
              <button
                type="button"
                onClick={resetCreator}
                className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD5] px-3 py-1 text-xs font-bold text-[#5E5A54] hover:border-[#1A1918]"
              >
                <X size={12} weight="bold" />
                Cancel Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5E5A54]">
                Form Title
              </label>
              <input
                required
                placeholder="e.g. Mentor Application"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="mt-1.5 w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2 text-sm text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5E5A54]">
                Form Slug / Type
              </label>
              <input
                required
                disabled={isEdit}
                placeholder="e.g. mentor_apply"
                value={type}
                onChange={(e) => {
                  setTypeTouched(true);
                  setType(e.target.value);
                }}
                className="mt-1.5 w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2 font-mono text-sm text-[#1A1918] focus:border-[#F05A3E] focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5E5A54]">
              Description
            </label>
            <textarea
              required
              rows={2}
              placeholder="Describe who should apply and what happens next."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5 w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2 text-sm text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
            />
          </div>

          {/* Visibility & Eligibility */}
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#E8E3D9] bg-[#FAF8F5] p-4 sm:grid-cols-2">
            <div className="space-y-2">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
                Status &amp; Placement
              </span>
              <label className="flex items-center gap-2 text-xs font-medium text-[#1A1918]">
                <input
                  type="checkbox"
                  checked={isOpen}
                  onChange={(e) => setIsOpen(e.target.checked)}
                  className="accent-[#F05A3E]"
                />
                Open for Submissions
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-[#1A1918]">
                <input
                  type="checkbox"
                  checked={showOnPublic}
                  onChange={(e) => setShowOnPublic(e.target.checked)}
                  className="accent-[#F05A3E]"
                />
                Visible on Public /apply
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-[#1A1918]">
                <input
                  type="checkbox"
                  checked={showOnDashboard}
                  onChange={(e) => setShowOnDashboard(e.target.checked)}
                  className="accent-[#F05A3E]"
                />
                Visible on User Dashboard
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-[#1A1918]">
                <input
                  type="checkbox"
                  checked={includeTrack}
                  onChange={(e) => setIncludeTrack(e.target.checked)}
                  className="accent-[#F05A3E]"
                />
                Include Track Selector
              </label>
            </div>

            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
                Allowed Roles
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {ALL_ROLES.map((r) => {
                  const active = allowedRoles.includes(r);
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => toggleRole(r)}
                      className={`rounded-full border px-3 py-1 font-mono text-[11px] font-bold transition-colors ${
                        active
                          ? "border-[#1A1918] bg-[#FFD866] text-[#2B2308]"
                          : "border-[#E5DFD5] bg-white text-[#5E5A54]"
                      }`}
                    >
                      {r}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quick-Add Field Palette */}
          <div className="space-y-3 border-t border-[#E8E3D9] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#1A1918]">
                Drag &amp; Drop Fields ({fields.length})
              </span>
              <span className="text-[11px] text-[#8B857C]">
                Drag handle to reorder
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {FIELD_PRESETS.map((preset) => {
                const Icon = preset.icon;
                return (
                  <button
                    key={preset.type}
                    type="button"
                    onClick={() => addFieldPreset(preset)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD5] bg-[#FAF8F5] px-3 py-1.5 text-[11px] font-bold text-[#1A1918] transition-colors hover:border-[#1A1918] hover:bg-[#FFD866]"
                  >
                    <Icon size={13} weight="duotone" className="text-[#F05A3E]" />
                    + {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Draggable Field Cards */}
            <div className="space-y-2.5">
              {fields.map((field, idx) => {
                const isDragging = dragIndex === idx;
                const isDropTarget =
                  dragOverIndex === idx && dragIndex !== null && dragIndex !== idx;

                return (
                  <div
                    key={field._uid}
                    draggable
                    onDragStart={() => handleDragStart(idx)}
                    onDragOver={(e) => handleDragOver(e, idx)}
                    onDrop={(e) => handleDrop(e, idx)}
                    onDragEnd={() => {
                      setDragIndex(null);
                      setDragOverIndex(null);
                    }}
                    className={`rounded-2xl border-[1.5px] bg-[#FAF8F5] p-3.5 transition-all ${
                      isDropTarget
                        ? "border-[#F05A3E] ring-2 ring-[#F05A3E]/25"
                        : isDragging
                          ? "border-[#1A1918] opacity-50"
                          : "border-[#E5DFD5]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        title="Drag to reorder"
                        className="cursor-grab text-[#8B857C] active:cursor-grabbing"
                      >
                        <DotsSixVertical size={16} weight="bold" />
                      </span>

                      <input
                        required
                        placeholder="Field Label"
                        value={field.label}
                        onChange={(e) =>
                          updateField(idx, { label: e.target.value })
                        }
                        className="min-w-[140px] flex-1 rounded-xl border border-[#E5DFD5] bg-white px-3 py-1.5 text-xs font-semibold text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
                      />

                      <input
                        required
                        placeholder="key_name"
                        value={field.name}
                        onChange={(e) =>
                          updateField(idx, { name: e.target.value })
                        }
                        className="w-28 rounded-xl border border-[#E5DFD5] bg-white px-2.5 py-1.5 font-mono text-[11px] text-[#5E5A54]"
                      />

                      <select
                        value={field.type}
                        onChange={(e) =>
                          updateField(idx, {
                            type: e.target.value as FormFieldType,
                          })
                        }
                        className="rounded-xl border border-[#E5DFD5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1A1918]"
                      >
                        <option value="text">Text</option>
                        <option value="textarea">Long Text</option>
                        <option value="select">Dropdown</option>
                        <option value="file">File Upload</option>
                        <option value="url">URL</option>
                        <option value="number">Number</option>
                      </select>

                      <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5E5A54]">
                        <input
                          type="checkbox"
                          checked={field.required ?? true}
                          onChange={(e) =>
                            updateField(idx, { required: e.target.checked })
                          }
                          className="accent-[#F05A3E]"
                        />
                        Req
                      </label>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveField(idx, -1)}
                          disabled={idx === 0}
                          className="rounded-full border border-[#E5DFD5] bg-white p-1 text-[#5E5A54] disabled:opacity-30"
                        >
                          <ArrowUp size={11} weight="bold" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveField(idx, 1)}
                          disabled={idx === fields.length - 1}
                          className="rounded-full border border-[#E5DFD5] bg-white p-1 text-[#5E5A54] disabled:opacity-30"
                        >
                          <ArrowDown size={11} weight="bold" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeField(idx)}
                          className="rounded-full border border-[#da1e28]/30 bg-[#fff1f1] p-1 text-[#da1e28]"
                        >
                          <Trash size={11} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-2 pl-6">
                      {field.type === "select" ? (
                        <input
                          placeholder="Dropdown options (comma-separated, e.g. Yes, No, Maybe)"
                          value={(field.options ?? []).join(", ")}
                          onChange={(e) =>
                            updateField(idx, {
                              options: e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          className="w-full rounded-xl border border-[#E5DFD5] bg-white px-3 py-1.5 text-xs text-[#1A1918]"
                        />
                      ) : field.type === "file" ? (
                        <input
                          placeholder="Accepted extensions (e.g. .pdf,.png,.jpg)"
                          value={field.accept ?? ".pdf,.png,.jpg,.jpeg,.webp"}
                          onChange={(e) =>
                            updateField(idx, { accept: e.target.value })
                          }
                          className="w-full rounded-xl border border-[#E5DFD5] bg-white px-3 py-1.5 font-mono text-xs text-[#1A1918]"
                        />
                      ) : (
                        <input
                          placeholder="Placeholder text (optional)"
                          value={field.placeholder ?? ""}
                          onChange={(e) =>
                            updateField(idx, { placeholder: e.target.value })
                          }
                          className="w-full rounded-xl border border-[#E5DFD5] bg-white px-3 py-1.5 text-xs text-[#1A1918]"
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end border-t border-[#E8E3D9] pt-4">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-6 py-2.5 text-xs font-bold text-white shadow-[3px_3px_0px_#1A1918] transition-all hover:-translate-y-0.5 hover:bg-[#D9482D] disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : isEdit
                  ? "Update Application Form"
                  : "Publish Application Form"}
            </button>
          </div>
        </form>

        {/* Right 5 Cols: Live Form Preview */}
        <div className="sticky top-20 rounded-3xl border-[1.5px] border-[#1A1918] bg-white p-6 shadow-[4px_4px_0px_#1A1918] lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#E8E3D9] pb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCEEFF] px-3 py-0.5 text-[11px] font-bold text-[#143B66]">
              <Eye size={13} weight="duotone" />
              Live Applicant Preview
            </span>
            <span className="font-mono text-[10px] font-bold text-[#8B857C]">
              /apply/{type || "slug"}
            </span>
          </div>

          <div className="mt-4">
            <h3 className="font-display text-xl font-extrabold text-[#1A1918]">
              {title || "Untitled Application Form"}
            </h3>
            <p className="mt-1 text-xs text-[#5E5A54]">
              {description ||
                "Your form description will appear here for applicants."}
            </p>
          </div>

          <div className="mt-5 space-y-4">
            {includeTrack && (
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5E5A54]">
                  Primary Technical Track
                </span>
                <div className="mt-1 rounded-xl border border-[#E5DFD5] bg-[#FAF8F5] px-3 py-2 text-xs text-[#5E5A54]">
                  watsonx &amp; Applied AI
                </div>
              </div>
            )}

            {fields.map((f) => (
              <div key={f._uid}>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5E5A54]">
                  {f.label || "Untitled Field"}
                  {f.required !== false && (
                    <span className="ml-1 text-[#F05A3E]">*</span>
                  )}
                </span>
                {f.type === "textarea" ? (
                  <div className="mt-1 h-16 rounded-xl border border-[#E5DFD5] bg-[#FAF8F5] px-3 py-2 text-xs text-[#8B857C]">
                    {f.placeholder || "Long answer..."}
                  </div>
                ) : f.type === "file" ? (
                  <div className="mt-1 flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-dashed border-[#1A1918]/25 bg-[#FAF8F5] py-4 text-xs font-semibold text-[#5E5A54]">
                    <FileArrowUp size={16} weight="duotone" className="text-[#F05A3E]" />
                    Drag &amp; drop file or browse ({f.accept || ".pdf,.png,.jpg"})
                  </div>
                ) : f.type === "select" ? (
                  <div className="mt-1 rounded-xl border border-[#E5DFD5] bg-[#FAF8F5] px-3 py-2 text-xs text-[#5E5A54]">
                    {(f.options ?? ["Option 1"])[0] || "Select an option"}
                  </div>
                ) : (
                  <div className="mt-1 rounded-xl border border-[#E5DFD5] bg-[#FAF8F5] px-3 py-2 text-xs text-[#8B857C]">
                    {f.placeholder || `Enter ${f.type}...`}
                  </div>
                )}
              </div>
            ))}

            <div className="pt-2">
              <div className="inline-flex rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-5 py-2 text-xs font-bold text-white opacity-90">
                Submit Application
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

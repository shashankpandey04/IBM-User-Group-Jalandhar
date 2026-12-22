"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UploadSimple } from "@phosphor-icons/react";
import { deleteSpeakerAction, saveSpeakerAction } from "@/app/admin/actions";
import { uploadPublicImage } from "@/lib/storage";
import { TRACK_LIST } from "@/lib/tracks";
import type { Speaker, TrackId } from "@/lib/types";

export default function SpeakersManager({
  speakers,
  lockedTrack,
}: {
  speakers: Speaker[];
  lockedTrack: TrackId | null;
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [headline, setHeadline] = useState("");
  const [company, setCompany] = useState("");
  const [bio, setBio] = useState("");
  const [track, setTrack] = useState<TrackId>(lockedTrack ?? "ai");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [githubUrl, setGithubUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [twitterUrl, setTwitterUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setHeadline("");
    setCompany("");
    setBio("");
    setTrack(lockedTrack ?? "ai");
    setPhotoUrl(null);
    setGithubUrl("");
    setLinkedinUrl("");
    setTwitterUrl("");
  };

  const loadForEdit = (sp: Speaker) => {
    setEditingId(sp.id);
    setName(sp.name);
    setHeadline(sp.headline);
    setCompany(sp.company ?? "");
    setBio(sp.bio ?? "");
    setTrack(sp.track);
    setPhotoUrl(sp.photo_url);
    setGithubUrl(sp.github_url ?? "");
    setLinkedinUrl(sp.linkedin_url ?? "");
    setTwitterUrl(sp.twitter_url ?? "");
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadPublicImage(file, "speakers");
      setPhotoUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const res = await saveSpeakerAction({
      id: editingId ?? undefined,
      name,
      headline,
      company: company || null,
      bio: bio || null,
      track,
      photo_url: photoUrl,
      github_url: githubUrl || null,
      linkedin_url: linkedinUrl || null,
      twitter_url: twitterUrl || null,
    });
    setSaving(false);
    if (!res.ok) {
      setError(res.error || "Failed to save speaker");
      return;
    }
    resetForm();
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    const res = await deleteSpeakerAction(id);
    if (!res.ok) {
      setError(res.error || "Delete failed");
      return;
    }
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-border-hairline bg-surface p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-ink">
            {editingId ? "Edit Speaker" : "Add Speaker"}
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input
            required
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          />
          <input
            required
            placeholder="Headline / Role (e.g. Staff AI Engineer)"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          />
          <input
            placeholder="Company / Organization"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          />
          <select
            value={track}
            disabled={Boolean(lockedTrack)}
            onChange={(e) => setTrack(e.target.value as TrackId)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          >
            {TRACK_LIST.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
          <input
            type="url"
            placeholder="LinkedIn URL"
            value={linkedinUrl}
            onChange={(e) => setLinkedinUrl(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          />
          <input
            type="url"
            placeholder="GitHub URL"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          />
        </div>

        <textarea
          rows={3}
          placeholder="Speaker Bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
        />

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border-hairline bg-canvas px-4 py-2 text-xs font-medium text-ink hover:border-cobalt">
            <UploadSimple size={15} weight="bold" />
            {uploading ? "Uploading WebP..." : "Upload Photo (WebP 600px)"}
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </label>
          {photoUrl && (
            <span className="font-mono text-xs text-track-oss">
              Photo ready ({photoUrl.split("/").pop()})
            </span>
          )}
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className="rounded-full bg-cobalt px-6 py-2.5 text-xs font-medium text-white hover:bg-cobalt-hover disabled:opacity-60"
        >
          {saving ? "Saving..." : editingId ? "Update Speaker" : "Add Speaker"}
        </button>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {speakers.map((sp) => (
          <div
            key={sp.id}
            className="flex items-center justify-between gap-4 rounded-2xl border border-border-hairline bg-surface p-5"
          >
            <div className="min-w-0">
              <span className="meta-label text-[10px] text-cobalt">
                {sp.track}
              </span>
              <h3 className="mt-1 truncate font-display text-base font-bold text-ink">
                {sp.name}
              </h3>
              <p className="truncate text-xs text-ink-muted">
                {sp.headline}
                {sp.company ? ` • ${sp.company}` : ""}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => loadForEdit(sp)}
                className="rounded-full border border-border-hairline bg-canvas px-3.5 py-1.5 text-xs font-medium text-ink hover:border-cobalt"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(sp.id)}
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

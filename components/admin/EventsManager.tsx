"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Plus,
  Trash,
  UploadSimple,
} from "@phosphor-icons/react";
import { deleteEventAction, saveEventAction } from "@/app/admin/actions";
import { uploadPublicImage } from "@/lib/storage";
import { TRACK_LIST } from "@/lib/tracks";
import type {
  EventItem,
  EventStatus,
  LeaderGroup,
  Speaker,
  TrackId,
} from "@/lib/types";

interface AssignedSpeaker {
  speaker_id: string;
  session_title: string;
}

export default function EventsManager({
  events,
  speakers,
  groups,
  lockedTrack,
}: {
  events: EventItem[];
  speakers: Speaker[];
  groups: LeaderGroup[];
  lockedTrack: TrackId | null;
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [track, setTrack] = useState<TrackId>(lockedTrack ?? "ai");
  const [status, setStatus] = useState<EventStatus>("upcoming");
  const [eventDate, setEventDate] = useState("");
  const [venue, setVenue] = useState("");
  const [city, setCity] = useState("Jalandhar");
  const [hostGroupId, setHostGroupId] = useState<string>("");
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [cuebaseUrl, setCuebaseUrl] = useState("https://cuebase.netlify.app");
  const [slidesUrl, setSlidesUrl] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [assignedSpeakers, setAssignedSpeakers] = useState<AssignedSpeaker[]>(
    []
  );
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setSlug("");
    setTitle("");
    setSummary("");
    setDescription("");
    setTrack(lockedTrack ?? "ai");
    setStatus("upcoming");
    setEventDate("");
    setVenue("");
    setCity("Jalandhar");
    setHostGroupId("");
    setCoverUrl(null);
    setCuebaseUrl("https://cuebase.netlify.app");
    setSlidesUrl("");
    setRepoUrl("");
    setIsPublished(true);
    setAssignedSpeakers([]);
  };

  const loadForEdit = (ev: EventItem) => {
    setEditingId(ev.id);
    setSlug(ev.slug);
    setTitle(ev.title);
    setSummary(ev.summary);
    setDescription(ev.description);
    setTrack(ev.track);
    setStatus(ev.status);
    setEventDate(ev.event_date.slice(0, 16));
    setVenue(ev.venue);
    setCity(ev.city);
    setHostGroupId(ev.host_group_id ?? "");
    setCoverUrl(ev.cover_image_url);
    setCuebaseUrl(ev.cuebase_event_url);
    setSlidesUrl(ev.slides_url ?? "");
    setRepoUrl(ev.repo_url ?? "");
    setIsPublished(ev.is_published);
    setAssignedSpeakers(
      (ev.event_speakers ?? [])
        .sort((a, b) => a.sort_order - b.sort_order)
        .filter((es) => es.speakers)
        .map((es) => ({
          speaker_id: es.speakers!.id,
          session_title: es.session_title ?? "",
        }))
    );
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadPublicImage(file, "events");
      setCoverUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const moveSpeaker = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= assignedSpeakers.length) return;
    const copy = [...assignedSpeakers];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setAssignedSpeakers(copy);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const res = await saveEventAction({
      id: editingId ?? undefined,
      slug,
      title,
      summary,
      description,
      track,
      status,
      event_date: new Date(eventDate).toISOString(),
      venue,
      city,
      host_group_id: hostGroupId || null,
      cover_image_url: coverUrl,
      cuebase_event_url: cuebaseUrl,
      slides_url: slidesUrl || null,
      repo_url: repoUrl || null,
      is_published: isPublished,
      speakers: assignedSpeakers.map((s, idx) => ({
        speaker_id: s.speaker_id,
        session_title: s.session_title,
        sort_order: idx,
      })),
    });

    setSaving(false);
    if (!res.ok) {
      setError(res.error || "Failed to save event");
      return;
    }

    resetForm();
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    const res = await deleteEventAction(id);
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
        className="space-y-5 rounded-2xl border border-border-hairline bg-surface p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-ink">
            {editingId ? "Edit Event" : "Create Event"}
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
            placeholder="Event Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          />
          <input
            required
            placeholder="URL Slug (e.g. watsonx-rag-jalandhar)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 font-mono text-sm text-ink"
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
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as EventStatus)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          >
            <option value="upcoming">Upcoming</option>
            <option value="past">Past</option>
          </select>
          <input
            required
            type="datetime-local"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          />
          <select
            value={hostGroupId}
            onChange={(e) => setHostGroupId(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          >
            <option value="">Host: IBM User Group Jalandhar (Chapter)</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                Host Group: {g.name}
              </option>
            ))}
          </select>
          <input
            required
            placeholder="Venue (e.g. Block 34 Auditorium / Room 204)"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          />
          <input
            required
            placeholder="City"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          />
          <input
            required
            type="url"
            placeholder="Cuebase Event URL"
            value={cuebaseUrl}
            onChange={(e) => setCuebaseUrl(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          />
          <input
            type="url"
            placeholder="Slides URL (optional, for past events)"
            value={slidesUrl}
            onChange={(e) => setSlidesUrl(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          />
          <input
            type="url"
            placeholder="GitHub Repo URL (optional)"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          />
        </div>

        <input
          required
          placeholder="Short Summary (1-2 lines)"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          className="w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
        />

        <textarea
          rows={4}
          placeholder="Full Event Description & Prerequisites"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
        />

        {/* Cover Upload (WebP 1200px) */}
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border-hairline bg-canvas px-4 py-2 text-xs font-medium text-ink hover:border-cobalt">
            <UploadSimple size={15} weight="bold" />
            {uploading ? "Compressing & Uploading..." : "Upload Cover (WebP)"}
            <input
              type="file"
              accept="image/*"
              onChange={handleCoverUpload}
              className="hidden"
            />
          </label>
          {coverUrl && (
            <span className="truncate font-mono text-xs text-track-oss">
              Cover ready ({coverUrl.split("/").pop()})
            </span>
          )}
          <label className="ml-auto inline-flex items-center gap-2 text-xs font-medium text-ink">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
            />
            Published
          </label>
        </div>

        {/* Speaker Assignment & Ordering */}
        <div className="space-y-3 border-t border-border-hairline pt-4">
          <div className="flex items-center justify-between">
            <span className="meta-label text-ink-muted">
              Assigned Speakers ({assignedSpeakers.length})
            </span>
            {speakers.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  setAssignedSpeakers((prev) => [
                    ...prev,
                    { speaker_id: speakers[0].id, session_title: "" },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-full border border-border-hairline bg-canvas px-3 py-1 text-xs font-medium text-ink hover:border-cobalt"
              >
                <Plus size={12} weight="bold" />
                Add Speaker
              </button>
            )}
          </div>

          {assignedSpeakers.map((item, idx) => (
            <div
              key={`${item.speaker_id}-${idx}`}
              className="flex flex-wrap items-center gap-2 rounded-xl bg-canvas p-3"
            >
              <select
                value={item.speaker_id}
                onChange={(e) =>
                  setAssignedSpeakers((prev) =>
                    prev.map((row, i) =>
                      i === idx ? { ...row, speaker_id: e.target.value } : row
                    )
                  )
                }
                className="rounded-lg border border-border-hairline bg-surface px-3 py-1.5 text-xs text-ink"
              >
                {speakers.map((sp) => (
                  <option key={sp.id} value={sp.id}>
                    {sp.name}
                  </option>
                ))}
              </select>

              <input
                placeholder="Session title"
                value={item.session_title}
                onChange={(e) =>
                  setAssignedSpeakers((prev) =>
                    prev.map((row, i) =>
                      i === idx
                        ? { ...row, session_title: e.target.value }
                        : row
                    )
                  )
                }
                className="min-w-[200px] flex-1 rounded-lg border border-border-hairline bg-surface px-3 py-1.5 text-xs text-ink"
              />

              <button
                type="button"
                onClick={() => moveSpeaker(idx, -1)}
                className="rounded-lg border border-border-hairline bg-surface p-1.5 text-ink-muted hover:text-ink"
              >
                <ArrowUp size={13} />
              </button>
              <button
                type="button"
                onClick={() => moveSpeaker(idx, 1)}
                className="rounded-lg border border-border-hairline bg-surface p-1.5 text-ink-muted hover:text-ink"
              >
                <ArrowDown size={13} />
              </button>
              <button
                type="button"
                onClick={() =>
                  setAssignedSpeakers((prev) =>
                    prev.filter((_, i) => i !== idx)
                  )
                }
                className="rounded-lg border border-border-hairline bg-surface p-1.5 text-track-cloud"
              >
                <Trash size={13} />
              </button>
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className="rounded-full bg-cobalt px-6 py-2.5 text-xs font-medium text-white hover:bg-cobalt-hover disabled:opacity-60"
        >
          {saving ? "Saving..." : editingId ? "Update Event" : "Create Event"}
        </button>
      </form>

      {/* Existing Events List */}
      <div className="space-y-3">
        {events.map((ev) => (
          <div
            key={ev.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-hairline bg-surface p-5"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="meta-label text-[10px] text-cobalt">
                  {ev.track} • {ev.status}
                </span>
                {!ev.is_published && (
                  <span className="meta-label text-[10px] text-ink-subtle">
                    Draft
                  </span>
                )}
              </div>
              <h3 className="mt-1 font-display text-lg font-bold text-ink">
                {ev.title}
              </h3>
              <p className="text-xs text-ink-muted">
                {ev.venue} • {new Date(ev.event_date).toLocaleDateString("en-IN")}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => loadForEdit(ev)}
                className="rounded-full border border-border-hairline bg-canvas px-4 py-1.5 text-xs font-medium text-ink hover:border-cobalt"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(ev.id)}
                className="rounded-full border border-track-cloud/30 bg-track-cloud-soft px-4 py-1.5 text-xs font-medium text-track-cloud"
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

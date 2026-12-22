"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { CheckCircle, UploadSimple } from "@phosphor-icons/react";
import { updateOwnProfileAction } from "@/app/dashboard/actions";
import { uploadPublicImage } from "@/lib/storage";
import type { Profile } from "@/lib/types";

export default function ProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile.full_name);
  const [institution, setInstitution] = useState(profile.institution ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [skillsText, setSkillsText] = useState(
    (profile.skills ?? []).join(", ")
  );
  const [linkedinUrl, setLinkedinUrl] = useState(profile.linkedin_url ?? "");
  const [githubUrl, setGithubUrl] = useState(profile.github_url ?? "");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile.avatar_url);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    setSaved(false);
    try {
      const url = await uploadPublicImage(file, "avatars");
      setAvatarUrl(url);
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
    setSaved(false);

    const res = await updateOwnProfileAction({
      full_name: fullName,
      institution: institution || null,
      bio: bio || null,
      skills: skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      linkedin_url: linkedinUrl || null,
      github_url: githubUrl || null,
      avatar_url: avatarUrl,
    });

    setSaving(false);
    if (!res.ok) {
      setError(res.error || "Failed to update profile");
      return;
    }

    setSaved(true);
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-border-hairline bg-surface p-6 md:p-8"
    >
      {error && (
        <div className="rounded-xl border border-track-cloud/30 bg-track-cloud-soft px-4 py-3 text-xs font-medium text-track-cloud">
          {error}
        </div>
      )}

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-track-oss/30 bg-track-oss-soft px-4 py-3 text-xs font-medium text-track-oss">
          <CheckCircle size={15} weight="duotone" />
          Profile saved. If you are assigned to Leadership, Track Leads, or
          Campus Leads, your public card updates automatically.
        </div>
      )}

      <div className="flex flex-wrap items-center gap-5 border-b border-border-hairline pb-6">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-border-hairline bg-mist">
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt={fullName}
              fill
              className="object-cover"
              sizes="80px"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-display text-xl font-bold text-ink-muted">
              {fullName[0] || "U"}
            </div>
          )}
        </div>

        <div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border-hairline bg-canvas px-4 py-2 text-xs font-medium text-ink hover:border-cobalt">
            <UploadSimple size={14} weight="bold" />
            {uploading ? "Uploading WebP..." : "Upload Portrait (WebP)"}
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />
          </label>
          <p className="mt-2 text-[11px] text-ink-subtle">
            Automatically resized to 600px WebP and cached.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="meta-label block text-ink-muted">Full Name</label>
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink focus:border-cobalt focus:outline-none"
          />
        </div>

        <div>
          <label className="meta-label block text-ink-muted">
            College / Organization
          </label>
          <input
            placeholder="e.g. NIT Jalandhar / Company"
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink focus:border-cobalt focus:outline-none"
          />
        </div>

        <div>
          <label className="meta-label block text-ink-muted">
            LinkedIn URL
          </label>
          <input
            type="url"
            placeholder="https://linkedin.com/in/..."
            value={linkedinUrl}
            onChange={(e) => setLinkedinUrl(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink focus:border-cobalt focus:outline-none"
          />
        </div>

        <div>
          <label className="meta-label block text-ink-muted">GitHub URL</label>
          <input
            type="url"
            placeholder="https://github.com/..."
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink focus:border-cobalt focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="meta-label block text-ink-muted">
          Skills &amp; Focus Areas (comma-separated)
        </label>
        <input
          placeholder="e.g. Hybrid Cloud, OpenShift, watsonx, Python"
          value={skillsText}
          onChange={(e) => setSkillsText(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink focus:border-cobalt focus:outline-none"
        />
      </div>

      <div>
        <label className="meta-label block text-ink-muted">Bio</label>
        <textarea
          rows={4}
          placeholder="Tell the community what you build, research, or mentor on."
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink focus:border-cobalt focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={saving || uploading}
        className="rounded-full bg-cobalt px-6 py-2.5 text-sm font-medium text-white hover:bg-cobalt-hover disabled:opacity-60"
      >
        {saving ? "Saving..." : "Save Profile"}
      </button>
    </form>
  );
}

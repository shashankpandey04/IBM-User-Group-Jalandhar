import { createClient } from "@/lib/supabase/client";
import { compressImageToWebP } from "@/lib/image-compress";

export type PublicAssetFolder =
  | "speakers"
  | "events"
  | "organisers"
  | "avatars"
  | "groups";

export async function uploadPublicImage(
  file: File,
  folder: PublicAssetFolder
): Promise<string> {
  const maxWidth = folder === "events" ? 1200 : 600;
  const webpBlob = await compressImageToWebP(file, maxWidth);
  const filePath = `${folder}/${crypto.randomUUID()}.webp`;

  const supabase = createClient();
  const { error } = await supabase.storage
    .from("public-assets")
    .upload(filePath, webpBlob, {
      contentType: "image/webp",
      cacheControl: "31536000",
      upsert: false,
    });

  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  const { data } = supabase.storage
    .from("public-assets")
    .getPublicUrl(filePath);

  return data.publicUrl;
}

export async function uploadVendorBill(file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "pdf";
  const safeExt = ["pdf", "png", "jpg", "jpeg", "webp"].includes(ext)
    ? ext
    : "pdf";
  const filePath = `bills/${crypto.randomUUID()}.${safeExt}`;

  const supabase = createClient();
  const { error } = await supabase.storage
    .from("vendor-bills")
    .upload(filePath, file, {
      contentType: file.type || "application/octet-stream",
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    throw new Error(`Bill upload failed: ${error.message}`);
  }

  return filePath;
}

export async function uploadApplicationFile(file: File): Promise<string> {
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("File size must be 10 MB or less.");
  }
  const ext = file.name.split(".").pop()?.toLowerCase() || "pdf";
  const safeExt = [
    "pdf",
    "png",
    "jpg",
    "jpeg",
    "webp",
    "doc",
    "docx",
  ].includes(ext)
    ? ext
    : "pdf";
  const filePath = `applications/${crypto.randomUUID()}.${safeExt}`;

  const supabase = createClient();
  const { error } = await supabase.storage
    .from("public-assets")
    .upload(filePath, file, {
      contentType: file.type || "application/octet-stream",
      cacheControl: "31536000",
      upsert: false,
    });

  if (error) {
    throw new Error(`File upload failed: ${error.message}`);
  }

  const { data } = supabase.storage
    .from("public-assets")
    .getPublicUrl(filePath);

  return data.publicUrl;
}

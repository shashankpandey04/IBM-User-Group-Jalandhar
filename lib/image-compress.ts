/**
 * Compresses and resizes an image file to WebP on the client before uploading
 * to Supabase Storage, keeping bandwidth and LCP optimal.
 */
export async function compressImageToWebP(
  file: File,
  maxWidth: number,
  quality = 0.84
): Promise<Blob> {
  const imageBitmap = await createImageBitmap(file);
  const scale =
    imageBitmap.width > maxWidth ? maxWidth / imageBitmap.width : 1;
  const targetWidth = Math.round(imageBitmap.width * scale);
  const targetHeight = Math.round(imageBitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    imageBitmap.close();
    throw new Error("Unable to initialize canvas 2D context");
  }

  ctx.drawImage(imageBitmap, 0, 0, targetWidth, targetHeight);
  imageBitmap.close();

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("WebP conversion failed"));
          return;
        }
        resolve(blob);
      },
      "image/webp",
      quality
    );
  });
}

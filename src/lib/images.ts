import { MAX_IMAGE_BYTES } from "@/domain/attachments";

const MAX_DIMENSION = 1600;

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

/**
 * Shrinks a photo in the browser before upload. Phone photos are often larger than
 * the upload limit, and re-encoding also removes embedded metadata such as the
 * camera's GPS position. The server still validates the result.
 */
export async function prepareImage(file: File): Promise<File> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("This photo could not be read. Use a JPEG, PNG or WebP image.");
  }

  try {
    for (const [maxSide, quality] of [
      [MAX_DIMENSION, 0.82],
      [1200, 0.7],
      [900, 0.6],
    ] as const) {
      const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("This browser cannot process photos.");
      // JPEG has no transparency; fill first so transparent PNGs do not turn black.
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      const blob = await canvasToBlob(canvas, quality);
      if (blob && blob.size <= MAX_IMAGE_BYTES) {
        const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
        return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
      }
    }
  } finally {
    bitmap.close();
  }
  throw new Error("This photo is too large even after shrinking. Try a smaller one.");
}

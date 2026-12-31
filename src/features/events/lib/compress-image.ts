const MAX_IMAGE_DIMENSION = 1600;

async function readImageDimensions(
  file: File,
): Promise<{ width: number; height: number; dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result ?? "");
      const image = new Image();
      image.onload = () => {
        resolve({
          width: image.naturalWidth,
          height: image.naturalHeight,
          dataUrl,
        });
      };
      image.onerror = () => reject(new Error("Unable to load image"));
      image.src = dataUrl;
    };
    reader.onerror = () => reject(new Error("Unable to read image"));
    reader.readAsDataURL(file);
  });
}

async function canvasToFile(
  canvas: HTMLCanvasElement,
  fileName: string,
  mimeType: string,
  quality: number,
): Promise<File> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Unable to compress image"));
          return;
        }
        resolve(new File([blob], fileName, { type: mimeType }));
      },
      mimeType,
      quality,
    );
  });
}

/** Shrinks an image until it fits, or returns it as it was if it can't. */
export async function compressImageForUpload(
  file: File,
  maxBytes: number,
): Promise<File> {
  if (file.size <= maxBytes) return file;
  if (file.type === "image/gif") return file;

  try {
    const { width, height, dataUrl } = await readImageDimensions(file);
    const maxSide = Math.max(width, height);
    const initialScale =
      maxSide > MAX_IMAGE_DIMENSION ? MAX_IMAGE_DIMENSION / maxSide : 1;

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) return file;

    let targetWidth = Math.max(1, Math.round(width * initialScale));
    let targetHeight = Math.max(1, Math.round(height * initialScale));
    const image = new Image();

    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Unable to decode image"));
      image.src = dataUrl;
    });

    const outputType =
      file.type === "image/png" || file.type === "image/webp"
        ? "image/webp"
        : "image/jpeg";

    let quality = 0.9;
    let attempts = 0;
    let compressed = file;

    while (attempts < 8) {
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      context.clearRect(0, 0, targetWidth, targetHeight);
      context.drawImage(image, 0, 0, targetWidth, targetHeight);

      compressed = await canvasToFile(
        canvas,
        file.name.replace(/\.(png|jpe?g|webp)$/i, ".webp"),
        outputType,
        quality,
      );

      if (compressed.size <= maxBytes) return compressed;

      quality = Math.max(0.55, quality - 0.1);
      targetWidth = Math.max(1, Math.round(targetWidth * 0.9));
      targetHeight = Math.max(1, Math.round(targetHeight * 0.9));
      attempts += 1;
    }

    return compressed;
  } catch {
    return file;
  }
}

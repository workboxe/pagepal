// Used only inside DOM components: turns a photo into a finished scan page.
import { adjust, detectCorners, fullPage, rotate, straighten, type Pixels, type Quad, type ScanSettings } from "./scan-image";

export function loadPhoto(base64: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("This photo could not be opened"));
    image.src = `data:image/jpeg;base64,${base64}`;
  });
}

function pixels(image: HTMLImageElement, maxSide: number): Pixels {
  const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return context.getImageData(0, 0, canvas.width, canvas.height);
}

export const findCorners = (image: HTMLImageElement): Quad | undefined => detectCorners(pixels(image, 320));

export function renderPage(image: HTMLImageElement, settings: ScanSettings, maxSide: number) {
  const quad = settings.quad ?? findCorners(image) ?? fullPage;
  // Read a larger copy than the result needs, so a small page in the photo stays sharp.
  const result = adjust(rotate(straighten(pixels(image, maxSide * 1.5), quad, maxSide), settings.turn), settings);
  const canvas = document.createElement("canvas");
  canvas.width = result.width;
  canvas.height = result.height;
  canvas.getContext("2d")!.putImageData(new ImageData(result.data as Uint8ClampedArray<ArrayBuffer>, result.width, result.height), 0, 0);
  const url = canvas.toDataURL("image/jpeg", 0.8);
  return { url, jpeg: url.slice(url.indexOf(",") + 1), width: result.width, height: result.height };
}

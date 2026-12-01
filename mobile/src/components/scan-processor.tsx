"use dom";
import { useEffect } from "react";
import type { Look, Sheet } from "../lib/scan-store";

export type Job = Look & { id: string; source: string };
type Props = { job: Job | null; onDone: (id: string, sheet: Sheet | null) => Promise<void>; dom?: import("expo/dom").DOMProps };

const insets = { full: 0, auto: 0.035, tight: 0.075 };
const widest = 1600;

const load = (source: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = source;
  });

// Trims the edges, lifts the contrast to a clean greyscale, then turns the page.
async function clean({ source, rotation, enhance, crop }: Job): Promise<Sheet> {
  const image = await load(source);
  const inset = insets[crop];
  const trimmed = document.createElement("canvas");
  trimmed.width = Math.round(Math.max(1, image.width * (1 - inset * 2)));
  trimmed.height = Math.round(Math.max(1, image.height * (1 - inset * 2)));
  const first = trimmed.getContext("2d")!;
  first.drawImage(image, image.width * inset, image.height * inset, trimmed.width, trimmed.height, 0, 0, trimmed.width, trimmed.height);
  if (enhance) {
    const pixels = first.getImageData(0, 0, trimmed.width, trimmed.height);
    const data = pixels.data;
    for (let i = 0; i < data.length; i += 4) {
      const light = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      data[i] = data[i + 1] = data[i + 2] = Math.max(0, Math.min(255, (light - 128) * 1.32 + 138));
    }
    first.putImageData(pixels, 0, 0);
  }
  const turn = ((rotation % 360) + 360) % 360;
  const sideways = turn === 90 || turn === 270;
  const scale = Math.min(1, widest / Math.max(trimmed.width, trimmed.height));
  const out = document.createElement("canvas");
  out.width = Math.round((sideways ? trimmed.height : trimmed.width) * scale);
  out.height = Math.round((sideways ? trimmed.width : trimmed.height) * scale);
  const second = out.getContext("2d")!;
  second.translate(out.width / 2, out.height / 2);
  second.rotate((turn * Math.PI) / 180);
  second.drawImage(trimmed, (-trimmed.width * scale) / 2, (-trimmed.height * scale) / 2, trimmed.width * scale, trimmed.height * scale);
  return { dataUrl: out.toDataURL("image/jpeg", 0.86), width: out.width, height: out.height };
}

export default function ScanProcessor({ job, onDone }: Props) {
  useEffect(() => {
    if (!job) return;
    clean(job).then((sheet) => onDone(job.id, sheet), () => onDone(job.id, null));
  }, [job?.id]);
  return null;
}

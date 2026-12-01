// Pages captured in the current scan. They stay in memory until they are saved as a PDF.
import { useSyncExternalStore } from "react";

export type Crop = "full" | "auto" | "tight";
export type Look = { rotation: number; enhance: boolean; crop: Crop };
export type Sheet = { dataUrl: string; width: number; height: number };
export type ScanPage = Look & Sheet & { id: string; original: string };

let pages: ScanPage[] = [];
const listeners = new Set<() => void>();

function change(next: ScanPage[]) {
  pages = next;
  listeners.forEach((listener) => listener());
}
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const addPage = (page: ScanPage) => change([...pages, page]);
export const updatePage = (id: string, changes: Partial<ScanPage>) => change(pages.map((p) => (p.id === id ? { ...p, ...changes } : p)));
export const removePage = (id: string) => change(pages.filter((p) => p.id !== id));
export const clearPages = () => change([]);
export function movePage(id: string, step: -1 | 1) {
  const from = pages.findIndex((p) => p.id === id);
  const to = from + step;
  if (from < 0 || to < 0 || to >= pages.length) return;
  const next = [...pages];
  [next[from], next[to]] = [next[to], next[from]];
  change(next);
}

export const usePages = () => useSyncExternalStore(subscribe, () => pages, () => pages);

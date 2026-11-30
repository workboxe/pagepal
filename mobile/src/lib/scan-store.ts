// Scan sessions: the original photos and the changes made to each, so a scan can be edited again.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";
import { storageKeys } from "@shared/data";
import { uid } from "@shared/format";
import { keepsScans, removeFiles, saveCapture } from "./scan-files";
import { defaultScan, type ScanSettings } from "./scan-image";

export type ScanPage = { id: string; uri: string; settings: ScanSettings };
type Scans = Record<string, ScanPage[]>;

let scans: Scans = {};
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

const loaded = keepsScans
  ? AsyncStorage.getItem(storageKeys.scans).then((saved) => {
      if (!saved) return;
      scans = { ...(JSON.parse(saved) as Scans), ...scans };
      emit();
    }).catch(() => {})
  : Promise.resolve();

function change(id: string, update: (pages: ScanPage[]) => ScanPage[]) {
  scans = { ...scans, [id]: update(scans[id] ?? []) };
  emit();
  if (keepsScans) loaded.then(() => AsyncStorage.setItem(storageKeys.scans, JSON.stringify(scans)));
}

const none: ScanPage[] = [];
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const useScan = (id: string) => useSyncExternalStore(subscribe, () => scans[id] ?? none, () => none);

// Adds a photo as a new page, or in place of the page being scanned again.
export async function addCapture(scanId: string, photo: string, replaceId?: string) {
  await loaded;
  const id = uid("pg");
  const page = { id, uri: await saveCapture(id, photo), settings: defaultScan };
  const old = scans[scanId]?.find((p) => p.id === replaceId);
  change(scanId, (pages) => (old ? pages.map((p) => (p.id === old.id ? page : p)) : [...pages, page]));
  if (old) removeFiles([old.uri]);
}

export const saveSettings = (scanId: string, pageId: string, settings: ScanSettings) =>
  change(scanId, (pages) => pages.map((p) => (p.id === pageId ? { ...p, settings } : p)));

export function removePage(scanId: string, pageId: string) {
  const page = scans[scanId]?.find((p) => p.id === pageId);
  change(scanId, (pages) => pages.filter((p) => p.id !== pageId));
  if (page) removeFiles([page.uri]);
}

export const movePage = (scanId: string, pageId: string, by: -1 | 1) =>
  change(scanId, (pages) => {
    const from = pages.findIndex((p) => p.id === pageId);
    const to = from + by;
    if (from < 0 || to < 0 || to >= pages.length) return pages;
    const next = [...pages];
    [next[from], next[to]] = [next[to], next[from]];
    return next;
  });

export function removeScan(scanId: string) {
  const pages = scans[scanId] ?? [];
  change(scanId, () => []);
  removeFiles(pages.map((p) => p.uri));
}

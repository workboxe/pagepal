import { brand } from "./data";

// Money is stored as integer kobo.
export const naira = (value: number) => Math.round(value * 100);

export function money(kobo: number) {
  const sign = kobo < 0 ? "-" : "";
  const [whole, part] = (Math.abs(kobo) / 100).toFixed(2).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${sign}₦${grouped}${part === "00" ? "" : `.${part}`}`;
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// Lagos is UTC+1 all year, so a fixed offset is exact and works on every device.
const lagos = (at: number) => new Date(at + 3600_000);
const two = (value: number) => String(value).padStart(2, "0");

export const date = (at: number) => `${lagos(at).getUTCDate()} ${months[lagos(at).getUTCMonth()]}`;
export const time = (at: number) => `${two(lagos(at).getUTCHours())}:${two(lagos(at).getUTCMinutes())}`;
export const dateTime = (at: number) => `${date(at)}, ${time(at)}`;

export function ago(at: number, now = Date.now()) {
  const minutes = Math.floor((now - at) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "yesterday" : `${days} days ago`;
}

export const countdown = (until: number, now = Date.now()) => {
  const seconds = Math.max(0, Math.ceil((until - now) / 1000));
  return `${Math.floor(seconds / 60)}:${two(seconds % 60)}`;
};

export const fileSize = (bytes: number) =>
  bytes >= 1_048_576 ? `${(bytes / 1_048_576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

export const initials = (name: string) =>
  name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");

export const uid = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 10)}`;

export const currencyCode = brand.currency;

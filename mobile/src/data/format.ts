// All times are shown in Lagos time, which is one hour ahead of UTC all year.
const lagos = (at: number) => new Date(at + 3600000);
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"];

export const money = (value: number) => `${value < 0 ? "-" : ""}₦${String(Math.abs(Math.round(value))).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;

export const date = (at: number | string) => {
  const d = lagos(new Date(at).getTime());
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]}`;
};

export const time = (at: number) => {
  const d = lagos(at);
  const hour = d.getUTCHours();
  return `${hour % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${hour < 12 ? "am" : "pm"}`;
};

export const fileSize = (bytes: number) =>
  !bytes ? "0 KB" : bytes < 1048576 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1048576).toFixed(1)} MB`;

export const ago = (at: number) => {
  const minutes = Math.round((Date.now() - at) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  return hours < 24 ? `${hours}h ago` : `${Math.round(hours / 24)}d ago`;
};

export const initials = (name: string) => name.split(" ").map((word) => word[0]).slice(0, 2).join("").toUpperCase();

export const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

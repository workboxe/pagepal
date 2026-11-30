import type { Order } from "@shared/types";

const dayMs = 86_400_000;
const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const startOfDay = (at = Date.now()) => Math.floor((at + 3_600_000) / dayMs) * dayMs - 3_600_000;

export function byDay(orders: Order[], days: number, value: (list: Order[]) => number) {
  const today = startOfDay();
  return Array.from({ length: days }, (_, index) => {
    const from = today - (days - 1 - index) * dayMs;
    const date = new Date(from + 3_600_000);
    return {
      label: days > 10 ? String(date.getUTCDate()) : names[date.getUTCDay()],
      value: value(orders.filter((o) => o.createdAt >= from && o.createdAt < from + dayMs)),
    };
  });
}

export const printSales = (orders: Order[]) =>
  orders.filter((o) => o.payment === "paid").reduce((sum, o) => sum + o.quote.printing, 0);

export function tally<T>(list: T[], key: (item: T) => string) {
  const counts = new Map<string, number>();
  for (const item of list) counts.set(key(item), (counts.get(key(item)) ?? 0) + 1);
  return [...counts].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
}

export const percent = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)}%` : "0%");

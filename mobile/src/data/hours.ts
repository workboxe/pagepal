import type { Shop } from "./types";

// No shop accepts orders after this time of day.
const lastAcceptance = 18 * 60;
const day = 86400000;
const offset = 3600000;

const minutes = (clock: string) => {
  const [h, m] = clock.split(":").map(Number);
  return h * 60 + m;
};

// The moment a given minute of the Lagos day falls on, counting days from now.
const moment = (now: number, days: number, minute: number) => {
  const midnight = Math.floor((now + offset) / day) * day - offset;
  return midnight + days * day + minute * 60000;
};

export const isOpen = (shop: Shop, now = Date.now()) => {
  const local = new Date(now + offset);
  const minute = local.getUTCHours() * 60 + local.getUTCMinutes();
  return shop.accepting && shop.days.includes(local.getUTCDay()) && minute >= minutes(shop.open) && minute < minutes(shop.close);
};

const windowEnd = (shop: Shop) => Math.min(minutes(shop.close), lastAcceptance);

// When the current acceptance window ends, or when the next one begins.
export function acceptance(shop: Shop, now = Date.now()): { open: true; deadline: number } | { open: false; opensAt?: number } {
  for (let days = 0; days <= 7; days++) {
    const start = moment(now, days, minutes(shop.open));
    const end = moment(now, days, windowEnd(shop));
    if (!shop.days.includes(new Date(start + offset).getUTCDay()) || end <= now) continue;
    if (!shop.accepting) break;
    return start <= now ? { open: true, deadline: end } : { open: false, opensAt: start };
  }
  return { open: false };
}

export const hoursText = (shop: Shop) => `${shop.open} to ${shop.close}`;

const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const daysText = (shop: Shop) => (shop.days.length >= 6 ? "Mon to Sat" : shop.days.map((d) => names[d]).join(", "));

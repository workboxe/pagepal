import type { Order, OrderStatus, Role, Shop, StaffRole } from "./types";

type Actor = Role | "system";

// Every allowed status change and who may make it.
const transitions: Record<OrderStatus, Partial<Record<OrderStatus, Actor[]>>> = {
  awaiting_payment: { submitted: ["system"], cancelled: ["student"] },
  submitted: {
    accepted: ["shop"], rejected: ["shop"], cancelled: ["student", "admin"],
  },
  accepted: { printing: ["shop"], cancelled: ["admin"] },
  printing: { finishing: ["shop"], ready: ["shop"], cancelled: ["admin"] },
  finishing: { ready: ["shop"], cancelled: ["admin"] },
  ready: { completed: ["shop"], cancelled: ["admin"] },
  rejected: { cancelled: ["student"] },
  completed: {},
  cancelled: {},
};

export const canMove = (order: Order, to: OrderStatus, actor: Actor) =>
  transitions[order.status][to]?.includes(actor) ?? false;

export const shopActions: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  submitted: { to: "accepted", label: "Accept order" },
  accepted: { to: "printing", label: "Start printing" },
  printing: { to: "ready", label: "Mark ready" },
};

export const activeStatuses: OrderStatus[] = ["awaiting_payment", "submitted", "accepted", "printing", "finishing", "ready"];
// Orders that still need the student to do something stay in the active list.
export const isOpen = (order: Order) => activeStatuses.includes(order.status) || order.status === "rejected";

export const timeline: OrderStatus[] = ["submitted", "accepted", "printing", "finishing", "ready", "completed"];

export const progress: Record<OrderStatus, number> = {
  awaiting_payment: 0.05, submitted: 0.2, accepted: 0.4, printing: 0.6, finishing: 0.75,
  ready: 0.9, completed: 1, rejected: 0.2, cancelled: 0,
};

export type Area = "orders" | "pickup" | "services" | "money" | "staff" | "settings";

export const permissions: Record<StaffRole, Area[]> = {
  owner: ["orders", "pickup", "services", "money", "staff", "settings"],
  manager: ["orders", "pickup", "services", "settings"],
  operator: ["orders", "pickup"],
  counter: ["pickup"],
};

// Accepts a username, an order code or a pickup code (the QR holds the pickup code).
export function matchesPickup(order: Order, username: string, input: string) {
  const query = input.trim().toLowerCase().replace(/^@/, "");
  if (query.length < 3) return false;
  return [username, order.code, order.pickupCode].some((value) => value.toLowerCase() === query);
}

const day = 86_400_000;
const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
// Lagos is UTC+1 all year.
const lagos = (at: number) => new Date(at + 3_600_000);

// The shop's declared hours for a date. A special day overrides the weekly hours.
function hoursOn(shop: Shop, at: number) {
  const date = lagos(at).toISOString().slice(0, 10);
  return shop.specialHours.find((s) => s.date === date) ?? shop.hours.find((h) => h.day === weekdays[lagos(at).getUTCDay()]);
}

// An order sent after the shop has closed for the day is for the next day.
export function serviceDay(shop: Shop, now: number) {
  const today = hoursOn(shop, now);
  const clock = lagos(now).toISOString().slice(11, 16);
  return today?.enabled && clock >= today.close ? now + day : now;
}

// Students can only choose a shop that is switched on and working on that day.
export const isActive = (shop: Shop, now = Date.now()) =>
  shop.verification === "approved" && shop.intake === "accepting" && (hoursOn(shop, serviceDay(shop, now))?.enabled ?? false);

// A ready time exists only once the shop has accepted and given one.
export const readyEstimate = (order: Order) =>
  order.status === "accepted" || order.status === "printing" || order.status === "finishing" ? order.readyBy : undefined;

// Orders can be accepted from the shop's opening time until the platform cutoff. After that they wait,
// safely and without a countdown, for the next window.
export const cutoffTime = "18:00";

export type Acceptance =
  | { state: "eligible"; note: string; deadline: number }
  | { state: "scheduled"; note: string; opensAt: number };

export function acceptance(shop: Shop, now: number): Acceptance {
  const today = hoursOn(shop, now);
  const clock = lagos(now).toISOString().slice(11, 16);
  const close = today && today.close < cutoffTime ? today.close : cutoffTime;
  if (today?.enabled && clock >= today.open && clock < close) {
    const [h, m] = close.split(":").map(Number);
    const midnight = Math.floor((now + 3_600_000) / day) * day - 3_600_000;
    return { state: "eligible", note: `Acceptance is open until ${close}.`, deadline: midnight + (h * 60 + m) * 60_000 };
  }
  // Find the next day the shop opens.
  for (let ahead = clock < (today?.open ?? "00:00") && today?.enabled ? 0 : 1; ahead < 8; ahead += 1) {
    const at = now + ahead * day;
    const hours = hoursOn(shop, at);
    if (!hours?.enabled) continue;
    const [h, m] = hours.open.split(":").map(Number);
    const midnight = Math.floor((at + 3_600_000) / day) * day - 3_600_000;
    return { state: "scheduled", note: `Opens ${ahead === 0 ? "today" : ahead === 1 ? "tomorrow" : weekdays[lagos(at).getUTCDay()]} ${hours.open}`, opensAt: midnight + (h * 60 + m) * 60_000 };
  }
  return { state: "scheduled", note: "No opening day is set", opensAt: now + day };
}

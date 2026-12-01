import type { Order, OrderStatus, Role, Shop, StaffRole } from "./types";

type Actor = Role | "system";

// Every allowed status change and who may make it.
const transitions: Record<OrderStatus, Partial<Record<OrderStatus, Actor[]>>> = {
  awaiting_payment: { submitted: ["system"], cancelled: ["student"] },
  submitted: {
    accepted: ["shop"], rejected: ["shop"], cancelled: ["student", "admin"],
  },
  accepted: { printing: ["shop"], cancelled: ["admin"] },
  printing: { ready: ["shop"], cancelled: ["admin"] },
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

export const activeStatuses: OrderStatus[] = ["awaiting_payment", "submitted", "accepted", "printing", "ready"];
// Orders that still need the student to do something stay in the active list.
export const isOpen = (order: Order) => activeStatuses.includes(order.status) || order.status === "rejected";

export const timeline: OrderStatus[] = ["submitted", "accepted", "printing", "ready", "completed"];

export const progress: Record<OrderStatus, number> = {
  awaiting_payment: 0.05, submitted: 0.2, accepted: 0.4, printing: 0.65,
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
  order.status === "accepted" || order.status === "printing" ? order.readyBy : undefined;

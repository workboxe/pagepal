import { acceptance } from "./data";
import type { Order, OrderStatus, Role, Shop, StaffRole } from "./types";

type Actor = Role | "system";

// Every allowed status change and who may make it.
const transitions: Record<OrderStatus, Partial<Record<OrderStatus, Actor[]>>> = {
  awaiting_payment: { submitted: ["system"], cancelled: ["student"] },
  submitted: {
    accepted: ["shop"], rejected: ["shop"], expired: ["system"], cancelled: ["student", "admin"],
  },
  accepted: { printing: ["shop"], cancelled: ["admin"] },
  printing: { ready: ["shop"], cancelled: ["admin"] },
  ready: { completed: ["shop"], cancelled: ["admin"] },
  rejected: { submitted: ["student"], cancelled: ["student"] },
  expired: { submitted: ["student"], cancelled: ["student"] },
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
export const needsAttention: OrderStatus[] = ["rejected", "expired"];

// Orders that still need the student to do something stay in the active list.
export const isOpen = (order: Order) =>
  activeStatuses.includes(order.status) ||
  (needsAttention.includes(order.status) && order.payment === "paid");

export const timeline: OrderStatus[] = ["submitted", "accepted", "printing", "ready", "completed"];

export const progress: Record<OrderStatus, number> = {
  awaiting_payment: 0.05, submitted: 0.2, accepted: 0.4, printing: 0.65,
  ready: 0.9, completed: 1, rejected: 0.2, expired: 0.2, cancelled: 0,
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
const minuteOfDay = (at: number) => lagos(at).getUTCHours() * 60 + lagos(at).getUTCMinutes();
const clockTime = (hour: number) => `${hour % 12 || 12}:00 ${hour < 12 ? "AM" : "PM"}`;

export const acceptanceStart = clockTime(acceptance.fromHour);
export const acceptanceHours = `${acceptanceStart} to ${clockTime(acceptance.untilHour)}`;

export const inAcceptanceHours = (at: number) =>
  minuteOfDay(at) >= acceptance.fromHour * 60 && minuteOfDay(at) < acceptance.untilHour * 60;

// An order sent after hours is for the next day.
export const serviceDay = (now: number) => (minuteOfDay(now) >= acceptance.untilHour * 60 ? now + day : now);

function worksOn(shop: Shop, at: number) {
  const date = lagos(at).toISOString().slice(0, 10);
  const special = shop.specialHours.find((s) => s.date === date);
  if (special) return special.enabled;
  return shop.hours.find((h) => h.day === weekdays[lagos(at).getUTCDay()])?.enabled ?? false;
}

// Students can only choose a shop that is switched on and working that day.
export const isActive = (shop: Shop, now = Date.now()) =>
  shop.verification === "approved" && shop.intake === "accepting" && worksOn(shop, serviceDay(now));

export const clockRuns = (shop: Shop, now: number) => inAcceptanceHours(now) && isActive(shop, now);

// Why a paid order has no countdown yet.
export const queueNote = (shop: Shop, now = Date.now()) =>
  !inAcceptanceHours(now) ? `In the queue. The shop's time to accept starts at ${acceptanceStart}.`
    : "In the queue until the shop is active again.";

// A ready time exists only once the shop has accepted.
export function readyEstimate(order: Order, shop: Shop) {
  if (order.status !== "accepted" && order.status !== "printing") return undefined;
  const accepted = [...order.events].reverse().find((e) => e.status === "accepted")?.at;
  return accepted === undefined ? undefined : accepted + shop.turnaroundMin * 60_000;
}

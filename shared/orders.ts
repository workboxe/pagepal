import type { Order, OrderStatus, Role, StaffRole } from "./types";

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

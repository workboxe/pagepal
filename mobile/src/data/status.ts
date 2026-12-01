import type { OrderStatus, TxnType } from "./types";

export const statuses: Record<OrderStatus, { label: string; hint: string; tone: string; text: string; dot: string }> = {
  awaiting_acceptance: { label: "Awaiting acceptance", hint: "Waiting for the shop to accept", tone: "bg-amber-50 border border-amber-200", text: "text-amber-700", dot: "bg-amber-700" },
  queued: { label: "Queued", hint: "Queued for the next acceptance window", tone: "bg-slate-100 border border-slate-200", text: "text-slate-600", dot: "bg-slate-600" },
  accepted: { label: "Accepted", hint: "Shop accepted your order", tone: "bg-blue-50 border border-blue-200", text: "text-blue-700", dot: "bg-blue-700" },
  printing: { label: "Printing", hint: "Your pages are printing", tone: "bg-indigo-50 border border-indigo-200", text: "text-indigo-700", dot: "bg-indigo-700" },
  finishing: { label: "Finishing", hint: "Binding and finishing in progress", tone: "bg-violet-50 border border-violet-200", text: "text-violet-700", dot: "bg-violet-700" },
  ready: { label: "Ready for pickup", hint: "Show your pickup code at the counter", tone: "bg-emerald-50 border border-emerald-200", text: "text-emerald-700", dot: "bg-emerald-700" },
  completed: { label: "Completed", hint: "Order picked up", tone: "bg-slate-100 border border-slate-200", text: "text-slate-600", dot: "bg-slate-600" },
  rejected: { label: "Rejected by shop", hint: "Choose another shop or take a refund", tone: "bg-rose-50 border border-rose-200", text: "text-rose-700", dot: "bg-rose-600" },
  cancelled: { label: "Cancelled", hint: "Order cancelled", tone: "bg-slate-100 border border-slate-200", text: "text-slate-500", dot: "bg-slate-500" },
  refunded: { label: "Refunded", hint: "Refund returned to your wallet", tone: "bg-teal-50 border border-teal-200", text: "text-teal-700", dot: "bg-teal-700" },
};

export const progress: { key: OrderStatus; label: string }[] = [
  { key: "accepted", label: "Accepted" }, { key: "printing", label: "Printing" }, { key: "finishing", label: "Finishing" },
  { key: "ready", label: "Ready" }, { key: "completed", label: "Picked up" },
];

export const waiting: OrderStatus[] = ["queued", "awaiting_acceptance"];
export const active: OrderStatus[] = [...waiting, "accepted", "printing", "finishing", "ready"];
export const closed: OrderStatus[] = ["rejected", "cancelled", "refunded", "completed"];

export const orderViews: { key: string; label: string; statuses: OrderStatus[] }[] = [
  { key: "active", label: "Active", statuses: active },
  { key: "awaiting", label: "Awaiting", statuses: waiting },
  { key: "ready", label: "Ready", statuses: ["ready"] },
  { key: "completed", label: "Completed", statuses: ["completed"] },
  { key: "refunds", label: "Cancelled", statuses: ["cancelled", "rejected", "refunded"] },
];

export const txnKinds: Record<TxnType, { label: string; sign: "+" | "-" | ""; text: string; tile: string; icon: string }> = {
  topup: { label: "Wallet top-up", sign: "+", text: "text-emerald-600", tile: "bg-emerald-50", icon: "text-emerald-600" },
  refund: { label: "Refund", sign: "+", text: "text-emerald-600", tile: "bg-teal-50", icon: "text-teal-600" },
  order_payment: { label: "Order payment", sign: "-", text: "text-slate-700", tile: "bg-slate-100", icon: "text-slate-500" },
  reservation: { label: "Reserved for order", sign: "", text: "text-amber-600", tile: "bg-amber-50", icon: "text-amber-600" },
  release: { label: "Reservation released", sign: "", text: "text-slate-500", tile: "bg-slate-100", icon: "text-slate-500" },
};

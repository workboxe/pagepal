// Every change to the app's data. Pure functions, so the rules can be tested on their own.
import { money } from "./format";
import { acceptance } from "./hours";
import { app } from "./app";
import { quote } from "./pricing";
import { shops } from "./seed";
import { waiting } from "./status";
import type { Doc, Draft, MfaMethod, Notice, Order, ShopAction, Txn, TxnType, User } from "./types";

export type Wallet = { balance: number; reserved: number };

export type State = {
  sessionId?: string;
  users: User[];
  wallets: Record<string, Wallet>;
  drafts: Record<string, Draft>;
  documents: Doc[];
  orders: Order[];
  txns: Txn[];
  notices: Notice[];
  saved: string[];
};

export const emptyState: State = {
  users: [], wallets: {}, drafts: {}, documents: [], orders: [], txns: [], notices: [], saved: [],
};
export const emptyDraft: Draft = { documents: [], instructions: "" };

export type Action =
  | { type: "signIn"; email: string }
  | { type: "signOut" }
  | { type: "updateUser"; changes: Partial<Pick<User, "fullName" | "campus" | "phone" | "onboarded" | "notifyOrders" | "notifyPromos">> }
  | { type: "setMfa"; method: MfaMethod; on: boolean }
  | { type: "addDocument"; document: Omit<Doc, "userId"> }
  | { type: "renameDocument"; id: string; name: string }
  | { type: "deleteDocument"; id: string }
  | { type: "draft"; changes: Partial<Draft> }
  | { type: "pay"; orderId: string; at: number }
  | { type: "cancel"; orderId: string; at: number }
  | { type: "shop"; orderId: string; action: ShopAction; at: number }
  | { type: "readAll" }
  | { type: "sweep"; at: number }
  | { type: "toggleSaved"; id: string };

let counter = 0;
export const uid = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}${(counter++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const code = (length: number) => {
  const letters = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  return Array.from({ length }, () => letters[Math.floor(Math.random() * letters.length)]).join("");
};

export const currentUser = (state: State) => state.users.find((u) => u.id === state.sessionId);

const roleOf = (email: string) => (email === app.adminEmail ? "admin" : email === app.shopEmail ? "shop" : "student");

function signIn(state: State, raw: string): State {
  const email = raw.trim().toLowerCase();
  const known = state.users.find((u) => u.email === email);
  if (known) return { ...state, sessionId: known.id };
  const user: User = {
    id: uid("usr"), email, fullName: email.split("@")[0], campus: "", phone: "", role: roleOf(email),
    onboarded: false, notifyOrders: true, notifyPromos: false, mfa: [],
  };
  return {
    ...state, sessionId: user.id, users: [...state.users, user],
    wallets: { ...state.wallets, [user.id]: { balance: app.welcomeCredit, reserved: 0 } },
  };
}

function record(state: State, order: Order, type: TxnType, at: number, description: string, wallet: Wallet): State {
  const txn: Txn = {
    id: uid("txn"), userId: order.userId, type, amount: order.quote.total, balanceAfter: wallet.balance - wallet.reserved,
    reference: `TXN-${code(8)}`, description, status: "completed", orderId: order.id, orderReference: order.reference, createdAt: at,
  };
  return { ...state, wallets: { ...state.wallets, [order.userId]: wallet }, txns: [txn, ...state.txns] };
}

function notify(state: State, order: Order, type: Notice["type"], title: string, body: string, at: number): State {
  if (!state.users.find((u) => u.id === order.userId)?.notifyOrders) return state;
  const notice: Notice = { id: uid("ntc"), userId: order.userId, type, title, body, read: false, createdAt: at, orderId: order.id };
  return { ...state, notices: [notice, ...state.notices] };
}

const replace = (state: State, order: Order): State => ({ ...state, orders: state.orders.map((o) => (o.id === order.id ? order : o)) });
const stamp = (order: Order, label: string, at: number, note?: string): Order["timeline"] => [...order.timeline, { label, at, note }];

// Returns why the draft cannot be paid for, or the quote when it can.
export function checkout(state: State) {
  const user = currentUser(state);
  const draft = user && state.drafts[user.id];
  const shop = shops.find((s) => s.id === draft?.shopId);
  if (!user || !draft?.documents.length || !shop || !draft.config) return { error: "This order is no longer available." };
  if (draft.documents.some((d) => !state.documents.some((doc) => doc.id === d.id))) return { error: "A document in this order was deleted." };
  const price = quote(shop, draft.documents, draft.config);
  if ("error" in price) return { error: price.error };
  const wallet = state.wallets[user.id];
  return { user, draft, shop, quote: price, short: Math.max(0, price.total - (wallet.balance - wallet.reserved)) };
}

function pay(state: State, orderId: string, at: number): State {
  const ready = checkout(state);
  if ("error" in ready || ready.short || state.orders.some((o) => o.id === orderId)) return state;
  const { user, draft, shop, quote: price } = ready;
  const window = acceptance(shop, at);
  const order: Order = {
    id: orderId, userId: user.id, reference: `PP-${code(6)}`, status: window.open ? "awaiting_acceptance" : "queued",
    shopId: shop.id, shopName: shop.name, shopLocation: shop.location,
    documents: draft.documents.map((d) => ({ ...d, uri: state.documents.find((doc) => doc.id === d.id)?.uri ?? "" })),
    config: draft.config!, instructions: draft.instructions, quote: price, paymentStatus: "reserved",
    deadline: window.open ? window.deadline : undefined, opensAt: window.open ? undefined : window.opensAt,
    timeline: [
      { label: "Payment reserved", at, note: `${money(price.total)} held in your wallet` },
      { label: window.open ? "Sent to the shop" : "Queued for the next acceptance window", at },
    ],
    createdAt: at,
  };
  const wallet = state.wallets[user.id];
  let next: State = { ...state, orders: [order, ...state.orders], drafts: { ...state.drafts, [user.id]: emptyDraft } };
  next = record(next, order, "reservation", at, `Reserved for ${shop.name}`, { ...wallet, reserved: wallet.reserved + price.total });
  return notify(next, order, "payment", "Payment reserved", `${money(price.total)} is held for ${order.reference} until ${shop.name} accepts.`, at);
}

// Hands reserved money back, for a cancelled or declined order.
function release(state: State, order: Order, at: number, why: string): State {
  const wallet = state.wallets[order.userId];
  return record(state, order, "release", at, why, { ...wallet, reserved: wallet.reserved - order.quote.total });
}

const steps: Record<Exclude<ShopAction, "accept" | "reject">, { from: Order["status"]; to: Order["status"]; label: string; body: string }> = {
  printing: { from: "accepted", to: "printing", label: "Printing started", body: "Your pages are printing." },
  finishing: { from: "printing", to: "finishing", label: "Finishing", body: "Binding and finishing in progress." },
  ready: { from: "finishing", to: "ready", label: "Ready for pickup", body: "Show your pickup code at the counter." },
  complete: { from: "ready", to: "completed", label: "Picked up", body: "Order picked up." },
};

function shopMove(state: State, id: string, action: ShopAction, at: number): State {
  const order = state.orders.find((o) => o.id === id);
  if (!order) return state;
  if (action === "accept" || action === "reject") {
    if (!waiting.includes(order.status)) return state;
    if (action === "reject") {
      const declined: Order = { ...order, status: "rejected", paymentStatus: "refunded", timeline: stamp(order, "Declined by shop", at, "The shop could not take this order") };
      const next = release(replace(state, declined), declined, at, `${order.shopName} declined the order`);
      return notify(next, declined, "order", "Order declined", `${order.shopName} could not take ${order.reference}. Your money is back in your wallet.`, at);
    }
    const accepted: Order = { ...order, status: "accepted", paymentStatus: "paid", pickupCode: code(4), timeline: stamp(order, "Accepted by shop", at) };
    const wallet = state.wallets[order.userId];
    const next = record(replace(state, accepted), accepted, "order_payment", at, `Paid to ${order.shopName}`,
      { balance: wallet.balance - order.quote.total, reserved: wallet.reserved - order.quote.total });
    return notify(next, accepted, "order", "Order accepted", `${order.shopName} accepted ${order.reference}. Pickup code ${accepted.pickupCode}.`, at);
  }
  const step = steps[action];
  if (order.status !== step.from) return state;
  const moved: Order = { ...order, status: step.to, timeline: stamp(order, step.label, at) };
  return notify(replace(state, moved), moved, "order", step.label, `${order.reference}: ${step.body}`, at);
}

// Moves waiting orders between the queue and the shop as acceptance windows open and close.
function sweep(state: State, at: number): State {
  let changed = false;
  const orders = state.orders.map((order) => {
    const shop = shops.find((s) => s.id === order.shopId);
    if (!shop) return order;
    if (order.status === "queued") {
      const window = acceptance(shop, at);
      if (!window.open) return order;
      changed = true;
      return { ...order, status: "awaiting_acceptance" as const, deadline: window.deadline, opensAt: undefined, timeline: stamp(order, "Sent to the shop", at) };
    }
    if (order.status === "awaiting_acceptance" && order.deadline && order.deadline <= at) {
      const window = acceptance(shop, at);
      changed = true;
      return { ...order, status: "queued" as const, deadline: undefined, opensAt: window.open ? undefined : window.opensAt, timeline: stamp(order, "Queued for the next acceptance window", at) };
    }
    return order;
  });
  return changed ? { ...state, orders } : state;
}

export function reduce(state: State, action: Action): State {
  if (action.type === "signIn") return signIn(state, action.email);
  if (action.type === "sweep") return sweep(state, action.at);
  if (action.type === "shop") return shopMove(state, action.orderId, action.action, action.at);
  const user = currentUser(state);
  if (!user) return state;
  const updateUser = (changes: Partial<User>) => ({ ...state, users: state.users.map((u) => (u.id === user.id ? { ...u, ...changes } : u)) });
  switch (action.type) {
    case "signOut":
      return { ...state, sessionId: undefined };
    case "updateUser":
      return updateUser(action.changes);
    case "setMfa":
      return updateUser({ mfa: action.on ? [...new Set([...user.mfa, action.method])] : user.mfa.filter((m) => m !== action.method) });
    case "addDocument":
      return { ...state, documents: [{ ...action.document, userId: user.id }, ...state.documents] };
    case "renameDocument":
      return { ...state, documents: state.documents.map((d) => (d.id === action.id && d.userId === user.id ? { ...d, name: action.name } : d)) };
    case "deleteDocument": {
      const draft = state.drafts[user.id] ?? emptyDraft;
      return {
        ...state,
        documents: state.documents.filter((d) => d.id !== action.id || d.userId !== user.id),
        drafts: { ...state.drafts, [user.id]: { ...draft, documents: draft.documents.filter((d) => d.id !== action.id) } },
      };
    }
    case "draft":
      return { ...state, drafts: { ...state.drafts, [user.id]: { ...(state.drafts[user.id] ?? emptyDraft), ...action.changes } } };
    case "pay":
      return pay(state, action.orderId, action.at);
    case "cancel": {
      const order = state.orders.find((o) => o.id === action.orderId && o.userId === user.id);
      if (!order || !waiting.includes(order.status)) return state;
      const cancelled: Order = { ...order, status: "cancelled", paymentStatus: "refunded", timeline: stamp(order, "Cancelled", action.at, "Funds released to your wallet") };
      return release(replace(state, cancelled), cancelled, action.at, "You cancelled the order");
    }
    case "readAll":
      return { ...state, notices: state.notices.map((n) => (n.userId === user.id ? { ...n, read: true } : n)) };
    case "toggleSaved":
      return { ...state, saved: state.saved.includes(action.id) ? state.saved.filter((id) => id !== action.id) : [...state.saved, action.id] };
  }
}

import { demo, walletProvider } from "./data";
import { dateTime, money, uid } from "./format";
import { orderStatus } from "./labels";
import { canMove, isActive } from "./orders";
import { activeFee, defaultConfig, missingOptions, quote } from "./pricing";
import { buildSeed, defaultServices, weekHours } from "./seed";
import type {
  AdminUser, Announcement, BankAccount, Campaign, Campus, University, DocumentItem, Notice, Order, OrderStatus, PayMethod,
  PlatformConfig, Preferences, PrintConfig, Rep, Role, Service, Shop, Staff, State, Student, SupportCase,
  Verification, LedgerEntry,
} from "./types";
import { acceptanceEntries, orderEntry, refundEntries, ledgerEntry, walletOf } from "./wallet";

export type Action =
  | { type: "signIn"; role: Role; email: string }
  | { type: "registerStudent"; name: string; email: string }
  | { type: "registerShop"; name: string; email: string; shopName: string; location: string; phone: string }
  | { type: "signOut" }
  | { type: "reset" }
  | { type: "preference"; patch: Partial<Preferences> }
  | { type: "updateStudent"; id: string; patch: Partial<Student> }
  | { type: "addFiles"; files: DocumentItem[] }
  | { type: "removeFile"; id: string }
  | { type: "updateFile"; id: string; pages?: number; counted?: boolean; config?: Partial<PrintConfig> }
  | { type: "draft"; shopId?: string; note?: string }
  | { type: "clearDraft" }
  | { type: "createOrder"; id: string }
  | { type: "pay"; orderId: string; method: PayMethod; outcome: "success" | "pending" | "failed" }
  | { type: "activateWallet" }
  | { type: "topUp"; studentId: string; amount: number }
  | { type: "move"; orderId: string; to: OrderStatus; by: Role; actor: string; reason?: string; readyBy?: number }
  | { type: "resubmit"; orderId: string }
  | { type: "refund"; orderId: string; actor: string }
  | { type: "rate"; orderId: string; rating: number }
  | { type: "tick" }
  | { type: "simulateOrder"; shopId: string }
  | { type: "updateShop"; shopId: string; patch: Partial<Shop> }
  | { type: "saveService"; shopId: string; service: Service; actor?: string }
  | { type: "deleteService"; shopId: string; serviceId: string; actor?: string }
  | { type: "saveStaff"; staff: Staff; actor?: string }
  | { type: "assignOrder"; orderId: string; staffName: string; actor: string }
  | { type: "setShopAccount"; shopId: string; account: NonNullable<Shop["account"]>; actor: string }
  | { type: "saveUniversity"; university: University; actor: string }
  | { type: "saveCampus"; campus: Campus; actor: string }
  | { type: "publishAnnouncement"; id: string; actor: string }
  | { type: "saveBank"; bank: BankAccount }
  | { type: "withdraw"; shopId: string; amount: number }
  | { type: "settleWithdrawal"; id: string; ok: boolean; actor: string }
  | { type: "createCase"; case: Pick<SupportCase, "category" | "subject" | "orderId" | "priority">; text: string }
  | { type: "replyCase"; caseId: string; author: string; role: Role; text: string; internal?: boolean }
  | { type: "updateCase"; caseId: string; patch: Partial<SupportCase>; actor: string }
  | { type: "readNotices"; ids: string[] }
  | { type: "setVerification"; shopId: string; value: Verification; actor: string; reason?: string; notes?: string }
  | { type: "setStudentStatus"; id: string; status: Student["status"]; actor: string }
  | { type: "saveCampaign"; campaign: Campaign; actor: string }
  | { type: "publishFee"; first: number; additional: number; effectiveFrom: number; note: string; actor: string }
  | { type: "saveAdmin"; admin: AdminUser; actor: string }
  | { type: "saveRep"; rep: Rep; actor: string }
  | { type: "announce"; announcement: Pick<Announcement, "title" | "message" | "audience" | "channel"> & Partial<Pick<Announcement, "publishAt" | "expiresAt">>; actor: string }
  | { type: "saveConfig"; config: PlatformConfig; actor: string };

const upsert = <T extends { id: string }>(list: T[], item: T) =>
  list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [item, ...list];

const patchById = <T extends { id: string }>(list: T[], id: string, patch: Partial<T>) =>
  list.map((x) => (x.id === id ? { ...x, ...patch } : x));

function notify(state: State, notice: Omit<Notice, "id" | "at" | "read">, now: number): State {
  return { ...state, notices: [{ ...notice, id: uid("n"), at: now, read: false }, ...state.notices].slice(0, 80) };
}

function audit(state: State, actor: string, action: string, target: string, now: number, detail?: string): State {
  return { ...state, audit: [{ id: uid("au"), at: now, actor, action, target, detail }, ...state.audit] };
}

const shopOf = (state: State, id: string) => state.shops.find((s) => s.id === id)!;

// Newest first.
const record = (state: State, ...lines: LedgerEntry[]): State => ({ ...state, ledger: [...[...lines].reverse(), ...state.ledger] });

// A shop can take an order only while it is active and offers everything asked for.
const canTake = (shop: Shop, files: DocumentItem[], now: number) => isActive(shop, now) && !missingOptions(shop, files).length;

function setOrder(state: State, order: Order): State {
  return { ...state, orders: state.orders.map((o) => (o.id === order.id ? order : o)) };
}

// Sending an order reserves its total in the wallet until the shop decides.
function submit(state: State, order: Order, now: number, actor: string): State {
  const next: Order = {
    ...order, status: "submitted", payment: "reserved", reason: undefined, submittedAt: now,
    auto: state.preferences.autoShop,
    events: [...order.events, { at: now, status: "submitted", actor }],
  };
  return notify(record(setOrder(state, next), orderEntry("reserve", order, now)),
    { audience: "shop", targetId: order.shopId, title: "New order", body: `${order.code} is waiting for you.`, orderId: order.id }, now);
}

function studentMessage(order: Order) {
  switch (order.status) {
    case "accepted": return `The shop accepted your order.${order.readyBy ? ` Ready by about ${dateTime(order.readyBy)}.` : ""}`;
    case "printing": return "Your documents are printing.";
    case "finishing": return "Your documents are being finished.";
    case "ready": return "Your order is ready for pickup.";
    case "completed": return "Your order has been collected.";
    case "rejected": return `${money(order.quote.total)} is back in your wallet. Choose another shop.`;
    default: return undefined;
  }
}

// Changes an order's status and moves its money to match.
function move(state: State, order: Order, to: OrderStatus, actor: string, now: number, reason?: string, readyBy?: number): State {
  let payment = order.payment;
  let lines: LedgerEntry[] = [];
  if (to === "accepted" && payment === "reserved") {
    payment = "paid";
    lines = acceptanceEntries(order, now);
  } else if ((to === "rejected" || to === "cancelled") && payment === "reserved") {
    payment = "released";
    lines = [orderEntry("release", order, now)];
  } else if (to === "cancelled" && payment === "paid") {
    payment = "refunded";
    lines = refundEntries(order, now);
  }
  const next: Order = {
    ...order, status: to, payment, reason: reason ?? order.reason, readyBy: readyBy ?? order.readyBy,
    collectedBy: to === "completed" ? actor : order.collectedBy,
    events: [...order.events, { at: now, status: to, actor, note: reason }],
  };
  let result = record(setOrder(state, next), ...lines);
  const body = studentMessage(next);
  if (body)
    result = notify(result, { audience: "student", targetId: order.studentId, title: orderStatus[to].text, body, orderId: order.id }, now);
  return result;
}

// Records a card or transfer payment into the wallet, updating the line that was waiting for it.
function fund(state: State, order: Order, status: LedgerEntry["status"], now: number): State {
  const waiting = state.ledger.find((l) => l.orderId === order.id && l.kind === "funding" && l.status === "pending");
  return waiting
    ? { ...state, ledger: state.ledger.map((l) => (l.id === waiting.id ? { ...l, status, at: now } : l)) }
    : record(state, orderEntry("funding", order, now, order.quote.total, status));
}

function newOrder(state: State, id: string, studentId: string, shop: Shop, files: DocumentItem[], note: string, now: number): Order {
  const number = Math.max(2040, ...state.orders.map((o) => Number(o.code.split("-")[1]) || 0)) + 1;
  return {
    id, code: `ORD-${number}`, pickupCode: `PK${number}${uid("").slice(1, 5).toUpperCase()}`,
    studentId, shopId: shop.id, items: files, note,
    quote: quote(shop, files, activeFee(state.fees, now)), status: "awaiting_payment", payment: "unpaid",
    createdAt: now, events: [],
  };
}

function signIn(state: State, role: Role, email: string): State {
  const address = email.trim().toLowerCase();
  const match = <T extends { email: string }>(list: T[], fallback: string) =>
    list.find((x) => x.email.toLowerCase() === address) ?? list.find((x) => x.email === fallback) ?? list[0];
  if (role === "student") {
    const user = match(state.students, demo.studentEmail);
    return { ...state, session: { role, userId: user.id, email: user.email } };
  }
  if (role === "admin") {
    const user = match(state.admins.filter((a) => a.status === "active"), demo.adminEmail);
    return { ...state, session: { role, userId: user.id, email: user.email } };
  }
  const member = state.staff.find((s) => s.email.toLowerCase() === address && s.status !== "revoked");
  if (member)
    return {
      ...state, session: { role, userId: member.id, email: member.email },
      staff: patchById(state.staff, member.id, { status: "active" }),
    };
  const owner = state.staff.find((s) => s.email === demo.shopEmail)!;
  return { ...state, session: { role, userId: owner.id, email: owner.email } };
}

// Demo stand-in for the shop: the next step and the seconds it takes.
const autoSteps: Partial<Record<OrderStatus, [OrderStatus, number]>> = {
  submitted: ["accepted", 12], accepted: ["printing", 13], printing: ["ready", 20],
};

// Only the demo shop acts on time. A waiting order never expires.
function tick(state: State, now: number): State {
  if (!state.preferences.autoShop) return state;
  let result = state;
  for (const order of state.orders) {
    const step = order.auto ? autoSteps[order.status] : undefined;
    const since = order.events[order.events.length - 1]?.at;
    if (!step || since === undefined || now - since < step[1] * 1000) continue;
    const shop = shopOf(result, order.shopId);
    result = move(result, order, step[0], shop.name, now, undefined,
      step[0] === "accepted" ? now + shop.turnaroundMin * 60_000 : undefined);
  }
  return result;
}

export function reduce(state: State, action: Action, now = Date.now()): State {
  switch (action.type) {
    case "signIn":
      return signIn(state, action.role, action.email);
    case "registerStudent": {
      const email = action.email.trim().toLowerCase();
      if (state.students.some((s) => s.email.toLowerCase() === email)) return signIn(state, "student", email);
      const base = action.name.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 12) || "student";
      let username = base;
      for (let i = 2; state.students.some((s) => s.username === username); i++) username = `${base}${i}`;
      const student: Student = {
        id: uid("st"), name: action.name.trim(), email, username, phone: "", matric: "",
        joinedAt: now, status: "active",
      };
      return {
        ...state, students: [...state.students, student], draft: { files: [], note: "" },
        session: { role: "student", userId: student.id, email },
      };
    }
    case "registerShop": {
      const email = action.email.trim().toLowerCase();
      if (state.staff.some((s) => s.email.toLowerCase() === email)) return signIn(state, "shop", email);
      const shop: Shop = {
        id: uid("s"), name: action.shopName, ownerName: action.name, email, phone: action.phone,
        location: action.location, distanceKm: 1, rating: 0, reviews: 0,
        turnaroundMin: 30, intake: "closed", verification: "pending", description: "", joinedAt: now,
        services: defaultServices(30, 120), hours: weekHours(), specialHours: [],
      };
      const owner: Staff = { id: uid("sf"), shopId: shop.id, name: action.name, email, role: "owner", status: "active" };
      const next = { ...state, shops: [...state.shops, shop], staff: [...state.staff, owner],
        session: { role: "shop" as const, userId: owner.id, email } };
      return notify(next, { audience: "admin", title: "Shop awaiting approval", body: `${shop.name} submitted an application.` }, now);
    }
    case "signOut":
      return { ...state, session: null };
    case "reset":
      return { ...buildSeed(now, state.preferences.autoShop), session: null };
    case "preference":
      return { ...state, preferences: { ...state.preferences, ...action.patch } };
    case "updateStudent":
      return { ...state, students: patchById(state.students, action.id, action.patch) };
    case "addFiles":
      return { ...state, draft: { ...state.draft, files: [...state.draft.files, ...action.files] } };
    case "removeFile": {
      const files = state.draft.files.filter((f) => f.id !== action.id);
      return { ...state, draft: { ...state.draft, files, replaces: files.length ? state.draft.replaces : undefined } };
    }
    case "updateFile":
      return { ...state, draft: { ...state.draft, files: state.draft.files.map((f) => f.id !== action.id ? f : {
        ...f, pages: action.pages ?? f.pages, counted: action.counted ?? f.counted, config: { ...f.config, ...action.config },
      }) } };
    case "draft":
      return { ...state, draft: { ...state.draft, shopId: action.shopId ?? state.draft.shopId, note: action.note ?? state.draft.note } };
    case "clearDraft":
      return { ...state, draft: { files: [], note: "" } };
    case "createOrder": {
      const { files, shopId, note, replaces } = state.draft;
      if (state.session?.role !== "student" || !shopId || !files.length || !canTake(shopOf(state, shopId), files, now)) return state;
      const shop = shopOf(state, shopId);
      const order = newOrder(state, action.id, state.session.userId, shop, files, note, now);
      const next = { ...state, orders: [order, ...state.orders], draft: { files: [], note: "" } };
      // Sending a rejected order somewhere else closes the old one.
      const old = state.orders.find((o) => o.id === replaces);
      return old && canMove(old, "cancelled", "student")
        ? move(next, old, "cancelled", "You", now, `Sent to ${shop.name} as ${order.code}`) : next;
    }
    case "resubmit": {
      const order = state.orders.find((o) => o.id === action.orderId);
      if (!order || order.status !== "rejected") return state;
      return { ...state, draft: { files: order.items, note: order.note, replaces: order.id } };
    }
    case "pay": {
      const order = state.orders.find((o) => o.id === action.orderId);
      if (!order || order.status !== "awaiting_payment" || !canTake(shopOf(state, order.shopId), order.items, now)) return state;
      if (action.method === "wallet") {
        if (walletOf(state.ledger, order.studentId).available < order.quote.total) return state;
        return submit(state, { ...order, paidWith: "wallet" }, now, "Reserved from wallet");
      }
      // Card and transfer money goes into the wallet first, and is only then reserved.
      if (action.outcome === "success")
        return submit(fund(state, order, "completed", now), { ...order, paidWith: "gateway" }, now, "Payment confirmed");
      return fund(setOrder(state, { ...order, payment: action.outcome }), order, action.outcome, now);
    }
    case "move": {
      const order = state.orders.find((o) => o.id === action.orderId);
      if (!order || !canMove(order, action.to, action.by)) return state;
      // A shop accepts by saying when the order will be ready.
      if (action.to === "accepted" && !(action.readyBy && action.readyBy > now)) return state;
      return move(state, { ...order, auto: false }, action.to, action.actor, now, action.reason, action.readyBy);
    }
    case "refund": {
      const order = state.orders.find((o) => o.id === action.orderId);
      if (!order || order.payment !== "paid") return state;
      const refunded = record(setOrder(state, { ...order, payment: "refunded" }), ...refundEntries(order, now));
      const result = notify(refunded, {
        audience: "student", targetId: order.studentId, title: "Refund issued",
        body: `${money(order.quote.total)} for ${order.code} is back in your wallet.`, orderId: order.id,
      }, now);
      return audit(result, action.actor, "Refunded order", order.code, now, money(order.quote.total));
    }
    case "activateWallet": {
      const student = state.students.find((s) => s.id === state.session?.userId);
      if (!student || state.wallets.some((w) => w.studentId === student.id)) return state;
      const number = String(1000000000 + Math.floor(Math.random() * 8999999999));
      return { ...state, wallets: [...state.wallets, { studentId: student.id, bank: walletProvider.bank, number, accountName: student.name }] };
    }
    case "topUp":
      return action.amount > 0 ? notify(record(state, ledgerEntry("funding", action.amount, now, { studentId: action.studentId })),
        { audience: "student", targetId: action.studentId, title: "Wallet funded", body: `${money(action.amount)} has arrived.` }, now) : state;
    case "rate":
      return { ...state, orders: patchById(state.orders, action.orderId, { rating: action.rating }) };
    case "tick":
      return tick(state, now);
    case "simulateOrder": {
      const shop = shopOf(state, action.shopId);
      const others = state.students.filter((s) => s.id !== state.session?.userId);
      const student = others[state.orders.length % others.length] ?? state.students[0];
      const samples = [["Tutorial Sheet.pdf", 6], ["Project Report.pdf", 28], ["Lecture Notes.docx", 14], ["Certificate.jpg", 1]] as const;
      const [name, pages] = samples[state.orders.length % samples.length];
      const file: DocumentItem = { id: uid("doc"), name, ext: name.split(".").pop()!, pages, sizeBytes: pages * 90_000, config: defaultConfig };
      const order = { ...newOrder(state, uid("o"), student.id, shop, [file], "", now) };
      const result = submit({ ...state, orders: [order, ...state.orders] }, order, now, "Payment confirmed");
      return { ...result, orders: patchById(result.orders, order.id, { auto: false }) };
    }
    // Pausing or closing never touches orders already sent to the shop.
    case "updateShop":
      return { ...state, shops: patchById(state.shops, action.shopId, action.patch) };
    case "saveService": {
      const shop = shopOf(state, action.shopId);
      const before = shop.services.find((s) => s.id === action.service.id);
      const result = { ...state, shops: patchById(state.shops, shop.id, { services: upsert(shop.services, action.service) }) };
      const detail = !before ? `Added at ${money(action.service.price)}`
        : before.price !== action.service.price ? `${money(before.price)} to ${money(action.service.price)}`
        : before.available !== action.service.available ? (action.service.available ? "Switched on" : "Switched off") : "Details updated";
      const kind = before && before.price !== action.service.price ? "Price change" : "Service change";
      return { ...result, audit: [{ id: uid("au"), at: now, actor: action.actor ?? shop.ownerName, action: kind,
        target: action.service.name, detail, shopId: shop.id }, ...state.audit] };
    }
    case "deleteService": {
      const shop = shopOf(state, action.shopId);
      const gone = shop.services.find((s) => s.id === action.serviceId);
      return { ...state, shops: patchById(state.shops, shop.id, { services: shop.services.filter((s) => s.id !== action.serviceId) }),
        audit: [{ id: uid("au"), at: now, actor: action.actor ?? shop.ownerName, action: "Service removed", target: gone?.name ?? "Service", shopId: shop.id }, ...state.audit] };
    }
    case "saveStaff": {
      const known = state.staff.some((s) => s.id === action.staff.id);
      return { ...state, staff: upsert(state.staff, action.staff),
        audit: [{ id: uid("au"), at: now, actor: action.actor ?? "Shop owner", action: known ? "Staff access changed" : "Staff invited",
          target: action.staff.name, detail: `${action.staff.role}, ${action.staff.status}`, shopId: action.staff.shopId }, ...state.audit] };
    }
    case "assignOrder": {
      const order = state.orders.find((o) => o.id === action.orderId);
      if (!order) return state;
      return { ...state, orders: patchById(state.orders, order.id, { assignedTo: action.staffName || undefined }),
        audit: [{ id: uid("au"), at: now, actor: action.actor, action: "Job assigned", target: order.code, detail: action.staffName || "Unassigned", shopId: order.shopId }, ...state.audit] };
    }
    case "setShopAccount": {
      const shop = shopOf(state, action.shopId);
      return audit({ ...state, shops: patchById(state.shops, shop.id, { account: action.account, intake: action.account === "active" ? shop.intake : "closed" }) },
        action.actor, action.account === "suspended" ? "Suspended print shop" : action.account === "active" ? "Reactivated print shop" : "Deactivated print shop", shop.name, now);
    }
    case "saveUniversity":
      return audit({ ...state, universities: upsert(state.universities, action.university) }, action.actor, "Saved university", action.university.name, now, action.university.status);
    case "saveCampus":
      return audit({ ...state, campuses: upsert(state.campuses, action.campus) }, action.actor, "Saved campus", action.campus.name, now, action.campus.status);
    case "publishAnnouncement": {
      const item = state.announcements.find((a) => a.id === action.id);
      if (!item) return state;
      let result: State = { ...state, announcements: patchById(state.announcements, item.id, { status: "published", publishAt: now, at: now }) };
      if (item.audience !== "shops") result = notify(result, { audience: "student", title: item.title, body: item.message }, now);
      if (item.audience !== "students") result = notify(result, { audience: "shop", title: item.title, body: item.message }, now);
      return audit(result, action.actor, "Published announcement", item.title, now);
    }
    case "saveBank":
      return { ...state, banks: [...state.banks.filter((b) => b.shopId !== action.bank.shopId), action.bank] };
    case "withdraw": {
      if (action.amount <= 0 || action.amount > shopBalance(state, action.shopId).available) return state;
      return { ...state, withdrawals: [{ id: uid("w"), shopId: action.shopId, amount: action.amount, at: now, status: "processing" }, ...state.withdrawals] };
    }
    case "settleWithdrawal": {
      const result = { ...state, withdrawals: patchById(state.withdrawals, action.id, { status: action.ok ? "paid" as const : "failed" as const }) };
      return audit(result, action.actor, action.ok ? "Marked withdrawal paid" : "Marked withdrawal failed", action.id, now);
    }
    case "createCase": {
      const session = state.session;
      if (!session) return state;
      const name = currentName(state);
      const requesterId = session.role === "shop" ? state.staff.find((s) => s.id === session.userId)!.shopId : session.userId;
      const number = Math.max(1040, ...state.cases.map((c) => Number(c.code.split("-")[1]))) + 1;
      const item: SupportCase = {
        ...action.case, id: uid("c"), code: `SUP-${number}`, status: "open", requesterId,
        requesterRole: session.role, requesterName: name, createdAt: now,
        messages: [{ id: uid("m"), at: now, author: name, role: session.role, text: action.text }],
      };
      return notify({ ...state, cases: [item, ...state.cases] }, { audience: "admin", title: "New support case", body: item.subject }, now);
    }
    case "replyCase": {
      const item = state.cases.find((c) => c.id === action.caseId)!;
      const message = { id: uid("m"), at: now, author: action.author, role: action.role, text: action.text, internal: action.internal };
      const status = action.internal ? item.status : action.role === "admin" ? "awaiting" : "open";
      let result: State = { ...state, cases: patchById(state.cases, item.id, { messages: [...item.messages, message], status }) };
      if (action.role === "admin" && !action.internal && item.requesterRole !== "admin")
        result = notify(result, { audience: item.requesterRole, targetId: item.requesterId, title: "Support replied", body: item.subject }, now);
      return result;
    }
    case "updateCase": {
      const item = state.cases.find((c) => c.id === action.caseId)!;
      return audit({ ...state, cases: patchById(state.cases, item.id, action.patch) }, action.actor, "Updated case", item.code, now,
        Object.values(action.patch).join(", "));
    }
    case "readNotices":
      return { ...state, notices: state.notices.map((n) => (action.ids.includes(n.id) ? { ...n, read: true } : n)) };
    case "setVerification": {
      const shop = shopOf(state, action.shopId);
      const approved = action.value === "approved";
      let result: State = { ...state, shops: patchById(state.shops, shop.id, {
        verification: action.value, intake: approved ? "accepting" : "closed", reviewedBy: action.actor,
        account: approved ? "active" : shop.account, reviewNotes: action.notes ?? action.reason ?? shop.reviewNotes,
      }) };
      result = notify(result, { audience: "shop", targetId: shop.id, title: "Verification update",
        body: approved ? "Your shop is approved." : action.value === "needs_info" ? (action.reason ?? "We need more information to finish your review.") : (action.reason ?? "Your verification status changed.") }, now);
      return audit(result, action.actor, `Set verification to ${action.value.replace("_", " ")}`, shop.name, now, action.reason);
    }
    case "setStudentStatus": {
      const student = state.students.find((s) => s.id === action.id)!;
      return audit({ ...state, students: patchById(state.students, action.id, { status: action.status }) },
        action.actor, action.status === "suspended" ? "Suspended student" : "Reactivated student", student.name, now);
    }
    case "saveCampaign":
      return audit({ ...state, campaigns: upsert(state.campaigns, action.campaign) }, action.actor, "Saved campaign", action.campaign.title, now, action.campaign.status);
    case "publishFee": {
      const version = Math.max(...state.fees.map((f) => f.version)) + 1;
      const { first, additional, effectiveFrom, note } = action;
      return audit({ ...state, fees: [{ version, first, additional, effectiveFrom, note }, ...state.fees] },
        action.actor, `Published fee version ${version}`, "Platform fee", now, `${money(first)} then ${money(additional)}`);
    }
    case "saveAdmin":
      return audit({ ...state, admins: upsert(state.admins, action.admin) }, action.actor, "Saved admin user", action.admin.name, now);
    case "saveRep":
      return audit({ ...state, reps: upsert(state.reps, action.rep) }, action.actor, "Saved campus representative", action.rep.name, now);
    case "announce": {
      const { audience, title, message } = action.announcement;
      const reach = (audience !== "shops" ? state.students.length : 0) + (audience !== "students" ? state.shops.length : 0);
      const later = !!action.announcement.publishAt && action.announcement.publishAt > now;
      let result: State = { ...state, announcements: [{ ...action.announcement, id: uid("an"), at: now, reach: later ? 0 : reach,
        status: later ? "scheduled" as const : "published" as const, publishAt: action.announcement.publishAt ?? now }, ...state.announcements] };
      if (later) return audit(result, action.actor, "Scheduled announcement", title, now);
      if (audience !== "shops") result = notify(result, { audience: "student", title, body: message }, now);
      if (audience !== "students") result = notify(result, { audience: "shop", title, body: message }, now);
      return audit(result, action.actor, "Published announcement", title, now);
    }
    case "saveConfig":
      return audit({ ...state, config: { ...action.config, updatedBy: action.actor, updatedAt: now } }, action.actor, "Updated configuration", "Platform", now);
  }
}

export function shopBalance(state: State, shopId: string) {
  // A shop is owed money only for orders it accepted.
  const orders = state.orders.filter((o) => o.shopId === shopId && o.payment === "paid");
  const sum = (list: Order[]) => list.reduce((total, o) => total + o.quote.printing, 0);
  const earned = sum(orders.filter((o) => o.status === "completed"));
  const pending = sum(orders.filter((o) => ["accepted", "printing", "finishing", "ready"].includes(o.status)));
  const withdrawals = state.withdrawals.filter((w) => w.shopId === shopId && w.status !== "failed");
  const total = (status: "paid" | "processing") =>
    withdrawals.filter((w) => w.status === status).reduce((n, w) => n + w.amount, 0);
  const processing = total("processing");
  const paidOut = total("paid");
  return { earned, pending, processing, paidOut, available: Math.max(0, earned - processing - paidOut) };
}

export const lastShopId = (state: State, studentId: string) =>
  state.orders.filter((o) => o.studentId === studentId && o.submittedAt !== undefined)
    .sort((a, b) => b.submittedAt! - a.submittedAt!)[0]?.shopId;

export function currentName(state: State) {
  const session = state.session;
  if (!session) return "";
  const list = session.role === "student" ? state.students : session.role === "shop" ? state.staff : state.admins;
  return list.find((x) => x.id === session.userId)?.name ?? "";
}

export const noticesFor = (state: State, role: Role, targetId?: string) =>
  state.notices.filter((n) => n.audience === role && (!n.targetId || n.targetId === targetId));

export const studentById = (state: State, id: string) => state.students.find((s) => s.id === id);

export { buildSeed, defaultConfig };
export type { State };

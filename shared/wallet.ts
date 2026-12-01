import { uid } from "./format";
import type { LedgerEntry, LedgerKind, Order } from "./types";

// Every money movement is one ledger line. Balances are always worked out from these lines.
export const ledgerEntry = (
  kind: LedgerKind, amount: number, at: number, ids: { studentId: string; shopId?: string; orderId?: string },
  status: LedgerEntry["status"] = "completed",
): LedgerEntry => ({ id: uid("lg"), reference: `TX${uid("").slice(1).toUpperCase()}`, kind, amount, at, status, ...ids });

export const orderEntry = (kind: LedgerKind, order: Order, at: number, amount = order.quote.total, status?: LedgerEntry["status"]) =>
  ledgerEntry(kind, amount, at, { studentId: order.studentId, shopId: order.shopId, orderId: order.id }, status);

// What each kind of line does to the money a student can spend and the money held for orders.
export const effect: Record<LedgerKind, { available: number; reserved: number; spent: number }> = {
  funding: { available: 1, reserved: 0, spent: 0 },
  reserve: { available: -1, reserved: 1, spent: 0 },
  release: { available: 1, reserved: -1, spent: 0 },
  debit: { available: 0, reserved: -1, spent: 1 },
  refund: { available: 1, reserved: 0, spent: -1 },
  // Accounting records for the shop and the platform. They never touch a student's balance.
  payable: { available: 0, reserved: 0, spent: 0 },
  fee: { available: 0, reserved: 0, spent: 0 },
};

export function walletOf(ledger: LedgerEntry[], studentId: string) {
  const balance = { available: 0, reserved: 0, spent: 0 };
  for (const line of ledger) {
    if (line.studentId !== studentId || line.status !== "completed") continue;
    balance.available += effect[line.kind].available * line.amount;
    balance.reserved += effect[line.kind].reserved * line.amount;
    balance.spent += effect[line.kind].spent * line.amount;
  }
  // Reserved money still belongs to the student until a shop accepts.
  return { ...balance, total: balance.available + balance.reserved };
}

// The lines a student sees in their activity.
export const studentLedger = (ledger: LedgerEntry[], studentId: string) =>
  ledger.filter((l) => l.studentId === studentId && l.kind !== "payable" && l.kind !== "fee");

// Acceptance turns the reservation into a debit and records who is owed what.
export const acceptanceEntries = (order: Order, at: number) => [
  orderEntry("fee", order, at, order.quote.platformFee),
  orderEntry("payable", order, at, order.quote.printing),
  orderEntry("debit", order, at),
];

// A refund returns the money to the wallet and cancels what the shop and platform were owed.
export const refundEntries = (order: Order, at: number) => [
  orderEntry("fee", order, at, -order.quote.platformFee),
  orderEntry("payable", order, at, -order.quote.printing),
  orderEntry("refund", order, at),
];

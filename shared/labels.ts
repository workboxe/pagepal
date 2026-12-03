import type { AdminRole, CaseStatus, LedgerKind, OrderStatus, PaymentStatus, Priority, StaffRole, Verification, Intake } from "./types";

export type Tone = "neutral" | "info" | "warning" | "success" | "danger";
type Label = { text: string; tone: Tone };

export const orderStatus: Record<OrderStatus, Label> = {
  awaiting_payment: { text: "Awaiting payment", tone: "warning" },
  submitted: { text: "Waiting for shop", tone: "warning" },
  accepted: { text: "Accepted", tone: "info" },
  printing: { text: "Printing", tone: "info" },
  finishing: { text: "Finishing", tone: "info" },
  ready: { text: "Ready for pickup", tone: "success" },
  completed: { text: "Collected", tone: "neutral" },
  rejected: { text: "Rejected", tone: "danger" },
  cancelled: { text: "Cancelled", tone: "neutral" },
};

export const paymentStatus: Record<PaymentStatus, Label> = {
  unpaid: { text: "Unpaid", tone: "warning" },
  pending: { text: "Confirming", tone: "warning" },
  reserved: { text: "Reserved", tone: "info" },
  paid: { text: "Paid", tone: "success" },
  released: { text: "Released", tone: "neutral" },
  failed: { text: "Failed", tone: "danger" },
  refunded: { text: "Refunded", tone: "neutral" },
};

export const ledgerKind: Record<LedgerKind, string> = {
  funding: "Money added",
  reserve: "Reserved for order",
  release: "Released to wallet",
  debit: "Paid for order",
  refund: "Refund",
  payable: "Owed to shop",
  fee: "Platform fee",
};

export const verification: Record<Verification, Label> = {
  pending: { text: "Pending", tone: "warning" },
  under_review: { text: "Under review", tone: "info" },
  needs_info: { text: "Needs information", tone: "warning" },
  approved: { text: "Approved", tone: "success" },
  rejected: { text: "Rejected", tone: "danger" },
  suspended: { text: "Suspended", tone: "danger" },
};

export const intake: Record<Intake, Label> = {
  accepting: { text: "Accepting orders", tone: "success" },
  paused: { text: "Paused", tone: "warning" },
  closed: { text: "Closed", tone: "neutral" },
};

export const caseStatus: Record<CaseStatus, Label> = {
  open: { text: "Open", tone: "warning" },
  in_progress: { text: "In progress", tone: "info" },
  awaiting: { text: "Awaiting reply", tone: "warning" },
  escalated: { text: "Escalated", tone: "danger" },
  resolved: { text: "Resolved", tone: "success" },
  closed: { text: "Closed", tone: "neutral" },
};

export const priority: Record<Priority, Label & { response: string }> = {
  P1: { text: "Critical", tone: "danger", response: "15 minutes" },
  P2: { text: "High", tone: "warning", response: "1 hour" },
  P3: { text: "Normal", tone: "info", response: "8 business hours" },
  P4: { text: "Low", tone: "neutral", response: "1 business day" },
};

export const staffRole: Record<StaffRole, { text: string; can: string }> = {
  owner: { text: "Owner", can: "Everything, including money and staff" },
  manager: { text: "Shop manager", can: "Orders, pickup, services and hours" },
  operator: { text: "Order operator", can: "Orders, printing queue and pickup" },
  counter: { text: "Counter staff", can: "Pickup only" },
};

export const adminRole: Record<AdminRole, string> = {
  super: "Super admin",
  operations: "Operations",
  finance: "Finance",
  verification: "Verification",
  support: "Support",
  marketing: "Marketing",
};

export const supportCategories = [
  "Print quality or fulfilment", "Payment or refund", "Collection", "Shop conduct",
  "Account or app", "Privacy or security",
];

export const rejectReasons = [
  "Equipment unavailable", "Service unavailable", "Capacity exceeded", "Document issue", "Shop closure", "Other",
];

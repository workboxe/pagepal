export type Role = "student" | "shop" | "admin";
export type MfaMethod = "totp" | "sms";

export type User = {
  id: string; email: string; fullName: string; campus: string; phone: string; role: Role;
  onboarded: boolean; notifyOrders: boolean; notifyPromos: boolean; mfa: MfaMethod[];
};

export type ServiceKey =
  | "print_bw" | "print_color" | "binding_spiral" | "binding_hard" | "lamination" | "stapling" | "photocopy";
export type Service = { key: ServiceKey; label: string; price: number; unit: "page" | "copy" };

export type Shop = {
  id: string; name: string; campus: string; location: string; address: string; distance: number;
  rating: number; reviews: number; phone: string; open: string; close: string; days: number[];
  pickupNote: string; accepting: boolean; ownerEmail?: string; services: Service[];
};

export type Opportunity = {
  id: string; category: string; title: string; summary: string; description: string; organiser: string;
  sponsored: boolean; deadline: string; location: string; applyUrl?: string;
};

export type DocumentKind = "scan" | "upload";
export type Doc = { id: string; userId: string; name: string; uri: string; size: number; pages: number; kind: DocumentKind; createdAt: number };
export type OrderDoc = { id: string; name: string; pages: number; uri: string };

export type Config = {
  color: "bw" | "color"; copies: number; sides: "single" | "double"; paperSize: "A4" | "A5";
  orientation: "portrait" | "landscape"; pageRanges: string; binding: "none" | "spiral" | "hard";
  lamination: boolean; stapling: boolean;
};

export type QuoteItem = { key: string; label: string; detail: string; amount: number };
export type Quote = {
  color: Config["color"]; copies: number; printedPages: number; items: QuoteItem[];
  subtotal: number; fee: number; uploads?: number; total: number;
};

export type Draft = {
  documents: { id: string; name: string; pages: number }[];
  shopId?: string; config?: Config; instructions: string;
};

export type OrderStatus =
  | "queued" | "awaiting_acceptance" | "accepted" | "printing" | "finishing" | "ready" | "completed"
  | "rejected" | "cancelled" | "refunded";

export type Order = {
  id: string; userId: string; reference: string; status: OrderStatus; shopId: string; shopName: string;
  shopLocation: string; documents: OrderDoc[]; config: Config; instructions: string; quote: Quote;
  paymentStatus: "reserved" | "paid" | "refunded"; deadline?: number; opensAt?: number; pickupCode?: string;
  timeline: { label: string; at: number; note?: string }[]; createdAt: number;
};

export type TxnType = "topup" | "refund" | "order_payment" | "reservation" | "release";
export type Txn = {
  id: string; userId: string; type: TxnType; amount: number; balanceAfter: number; reference: string;
  description: string; status: "completed"; orderId?: string; orderReference?: string; createdAt: number;
};

export type Notice = {
  id: string; userId: string; type: "order" | "payment" | "promo" | "system"; title: string; body: string;
  read: boolean; createdAt: number; orderId?: string;
};

export type ShopAction = "accept" | "printing" | "finishing" | "ready" | "complete" | "reject";

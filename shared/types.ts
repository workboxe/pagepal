export type Role = "student" | "shop" | "admin";
export type StaffRole = "owner" | "manager" | "operator" | "counter";
export type AdminRole = "super" | "operations" | "finance" | "verification" | "support" | "marketing";

export type OrderStatus =
  | "awaiting_payment" | "submitted" | "accepted" | "printing" | "finishing" | "ready"
  | "completed" | "rejected" | "cancelled";
// "reserved" is held in the wallet until the shop decides, and "released" went back to it.
export type PaymentStatus = "unpaid" | "pending" | "reserved" | "paid" | "released" | "failed" | "refunded";
export type Intake = "accepting" | "paused" | "closed";
export type Verification = "pending" | "under_review" | "needs_info" | "approved" | "rejected" | "suspended";

export type Student = {
  id: string; name: string; email: string; username: string;
  phone: string; matric: string; joinedAt: number; status: "active" | "suspended";
  level?: string; department?: string; campus?: string;
};

export type University = {
  id: string; name: string; shortName: string; type: "Federal" | "State" | "Private"; state: string;
  status: "live" | "onboarding" | "planned" | "paused"; notes?: string;
};
export type Campus = {
  id: string; universityId: string; name: string; shortName: string; state: string; address: string;
  repName: string; status: "active" | "inactive" | "planned";
};
export type ShopDocument = { name: string; status: "verified" | "pending" | "rejected" };
export type Equipment = { mono: boolean; colour: boolean; finishing: boolean };

export type RateKey =
  | "bw_a4" | "colour_a4" | "bw_a3" | "colour_a3"
  | "premium" | "stapled" | "spiral" | "laminated";

export type Service = {
  id: string; key?: RateKey; name: string;
  category: "printing" | "finishing" | "document";
  unit: "per side" | "per sheet" | "per copy" | "per document";
  price: number; description: string; available: boolean;
};

export type DayHours = { day: string; open: string; close: string; enabled: boolean };
export type SpecialHours = { id: string; label: string; date: string; open: string; close: string; enabled: boolean };

export type Shop = {
  id: string; name: string; ownerName: string; email: string; phone: string;
  location: string; distanceKm: number; rating: number; reviews: number;
  turnaroundMin: number; intake: Intake; verification: Verification; description: string;
  joinedAt: number; services: Service[]; hours: DayHours[]; specialHours: SpecialHours[];
  // Added for the admin and shop consoles. Every one is optional so saved data still loads.
  campus?: string; university?: string; account?: "active" | "inactive" | "suspended"; address?: string;
  reviewNotes?: string; reviewedBy?: string; documents?: ShopDocument[]; pickupInstructions?: string;
  equipment?: Equipment; minimumCharge?: number; acceptanceMins?: number; enforceWindow?: boolean;
};

export type PrintConfig = {
  copies: number; pageRange: string;
  paper: "A4" | "A3" | "A5"; color: "bw" | "colour"; sides: "single" | "double";
  orientation: "portrait" | "landscape"; stock: "standard" | "premium";
  finishing: "none" | "stapled" | "spiral" | "laminated";
};

export type DocumentItem = {
  id: string; name: string; ext: string; sizeBytes: number; pages: number;
  uri?: string; config: PrintConfig;
  // True once the page count was read from the file itself.
  counted?: boolean;
  // Set on PDFs made by scanning, so the scan can be edited again.
  scanId?: string;
};

export type QuoteLine = { label: string; amount: number };
export type Quote = {
  lines: QuoteLine[]; printing: number; platformFee: number; total: number; feeVersion: number;
};

export type PayMethod = "wallet" | "gateway";
export type Wallet = { studentId: string; bank: string; number: string; accountName: string };
export type LedgerKind = "funding" | "reserve" | "release" | "debit" | "refund" | "payable" | "fee";
export type LedgerEntry = {
  id: string; reference: string; kind: LedgerKind; status: "pending" | "completed" | "failed";
  amount: number; at: number; studentId: string; shopId?: string; orderId?: string;
};

export type OrderEvent = { at: number; status: OrderStatus; actor: string; note?: string };

export type Order = {
  id: string; code: string; pickupCode: string; studentId: string; shopId: string;
  items: DocumentItem[]; note: string; quote: Quote; status: OrderStatus; payment: PaymentStatus;
  createdAt: number; paidWith?: PayMethod; submittedAt?: number; events: OrderEvent[];
  // The completion time the shop gave when it accepted.
  readyBy?: number;
  reason?: string; collectedBy?: string; rating?: number; auto?: boolean;
  // Console fields: who is working the job, a note from the shop, and a rush job.
  assignedTo?: string; rejectNote?: string; priority?: boolean; disputed?: boolean;
};

export type CaseStatus = "open" | "in_progress" | "awaiting" | "escalated" | "resolved" | "closed";
export type Priority = "P1" | "P2" | "P3" | "P4";
export type CaseMessage = { id: string; at: number; author: string; role: Role; text: string; internal?: boolean };
export type SupportCase = {
  id: string; code: string; category: string; priority: Priority; status: CaseStatus; subject: string;
  orderId?: string; requesterId: string; requesterRole: Role; requesterName: string;
  assignee?: string; createdAt: number; messages: CaseMessage[];
};

export type Notice = {
  id: string; audience: Role; targetId?: string; title: string; body: string;
  at: number; read: boolean; orderId?: string;
};

export type Staff = {
  id: string; shopId: string; name: string; email: string; role: StaffRole;
  status: "active" | "invited" | "revoked"; permissions?: string[];
};

export type BankAccount = { shopId: string; bank: string; number: string; holder: string };
export type Withdrawal = { id: string; shopId: string; amount: number; at: number; status: "processing" | "paid" | "failed" };

export type CampaignStatus = "active" | "paused" | "draft" | "pending" | "ended" | "rejected";
export type Campaign = {
  id: string; title: string; sponsor: string; category: string; body: string;
  status: CampaignStatus; impressions: number; clicks: number;
  destinationUrl?: string; startDate?: string; endDate?: string; campus?: string;
};

export type FeeRule = { version: number; effectiveFrom: number; first: number; additional: number; note: string };
export type AdminUser = {
  id: string; name: string; email: string; role: AdminRole; status: "active" | "disabled" | "invited"; lastLogin?: number;
};
export type Rep = {
  id: string; name: string; email: string; area: string; status: "active" | "suspended" | "pending";
  phone?: string; campus?: string; notes?: string; referrals?: number; shopsOnboarded?: number; joinedAt?: number;
};
export type AnnouncementAudience = "students" | "shops" | "everyone" | "universities" | "campuses" | "employees" | "reps";
export type Announcement = {
  id: string; title: string; message: string; audience: AnnouncementAudience;
  channel: "push" | "email" | "banner" | "in_app"; at: number; reach: number;
  status?: "published" | "scheduled" | "expired"; publishAt?: number; expiresAt?: number;
};
export type AuditEvent = {
  id: string; at: number; actor: string; action: string; target: string; detail?: string; shopId?: string; role?: string;
};

export type PlatformConfig = {
  maintenance: boolean; bannerEnabled: boolean; bannerText: string; forceUpdate: boolean;
  minVersion: string; maxUploadMb: number; retentionDays: number;
  // Order rules, upload rules and channels, edited on the configuration page.
  serviceFeePercent?: number; acceptanceWindowMins?: number; autoCancelMins?: number;
  fileTypes?: string[]; paymentMethods?: string[]; pushEnabled?: boolean; emailEnabled?: boolean;
  maintenanceMessage?: string; updatedBy?: string; updatedAt?: number;
};

export type Session = { role: Role; userId: string; email: string };

export type Preferences = {
  autoShop: boolean; pushOrders: boolean; pushReminders: boolean; emailReceipts: boolean; sponsored: boolean;
};

// "replaces" is the rejected order these files came from, while the student picks another shop.
export type Draft = { files: DocumentItem[]; shopId?: string; note: string; replaces?: string };

export type State = {
  seededAt: number; session: Session | null; preferences: Preferences; draft: Draft;
  students: Student[]; shops: Shop[]; orders: Order[]; cases: SupportCase[];
  notices: Notice[]; staff: Staff[]; banks: BankAccount[]; withdrawals: Withdrawal[];
  campaigns: Campaign[]; fees: FeeRule[]; admins: AdminUser[]; reps: Rep[];
  announcements: Announcement[]; wallets: Wallet[]; ledger: LedgerEntry[]; audit: AuditEvent[]; config: PlatformConfig;
  universities: University[]; campuses: Campus[];
};

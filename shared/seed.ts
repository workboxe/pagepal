import { demo, school, walletProvider } from "./data";
import { naira, uid } from "./format";
import { defaultConfig, quote } from "./pricing";
import type {
  DayHours, DocumentItem, LedgerEntry, Order, OrderStatus, PrintConfig, Service, Shop, State, Student,
} from "./types";
import { acceptanceEntries, ledgerEntry, orderEntry, refundEntries } from "./wallet";

const minute = 60_000;
const hour = 60 * minute;
const day = 24 * hour;

export const weekHours = (): DayHours[] =>
  ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((name, index) => ({
    day: name, open: index === 5 ? "09:00" : "08:00", close: index === 5 ? "15:00" : index === 4 ? "17:00" : "18:00",
    enabled: index !== 6,
  }));

// Some shops also open on Sunday afternoon.
const sundayHours = () => weekHours().map((h) => (h.day === "Sunday" ? { ...h, enabled: true, open: "12:00", close: "20:00" } : h));

export function defaultServices(bw: number, colour: number): Service[] {
  const make = (
    id: string, name: string, category: Service["category"], unit: Service["unit"], price: number,
    key?: Service["key"], description = "",
  ): Service => ({ id, key, name, category, unit, price: naira(price), description, available: true });
  return [
    make("bw_a4", "Black and white A4", "printing", "per side", bw, "bw_a4"),
    make("colour_a4", "Colour A4", "printing", "per side", colour, "colour_a4"),
    make("bw_a3", "Black and white A3", "printing", "per side", bw * 2, "bw_a3"),
    make("colour_a3", "Colour A3", "printing", "per side", colour * 2, "colour_a3"),
    make("premium", "Premium 100gsm paper", "finishing", "per sheet", 10, "premium"),
    make("stapled", "Stapling", "finishing", "per copy", 50, "stapled"),
    make("spiral", "Spiral binding", "finishing", "per copy", 400, "spiral"),
    make("laminated", "Lamination", "finishing", "per copy", 300, "laminated"),
    make("photocopy", "Photocopy", "document", "per copy", 30),
    make("scan", "Scan to PDF", "document", "per document", 200),
  ];
}

// A shop belongs to the campus area named in its location.
const campusOf = (location: string) => school.campuses.find((c) => location.includes(c.shortName))?.shortName ?? school.campuses[0].shortName;

export function buildSeed(now: number, autoShop: boolean): State {
  const shop = (
    id: string, name: string, ownerName: string, email: string, location: string,
    extra: Partial<Shop>, bw: number, colour: number,
  ): Shop => ({
    id, name, ownerName, email, phone: "+234 801 000 0000", location, distanceKm: 0.5,
    rating: 4.7, reviews: 120, turnaroundMin: 20, intake: "accepting", verification: "approved",
    description: "Fast, careful printing for coursework, projects and handouts.",
    joinedAt: now - 90 * day, services: defaultServices(bw, colour), hours: weekHours(), specialHours: [],
    university: school.name, campus: campusOf(location), account: "active", address: `${location}, ${school.name}`,
    pickupInstructions: "Collect at the counter and show your pickup code.",
    equipment: { mono: true, colour: true, finishing: true }, minimumCharge: 0, acceptanceMins: 15,
    documents: [{ name: "Business registration", status: "verified" }, { name: "Proof of address", status: "verified" }],
    reviewedBy: "Zainab Bello", ...extra,
  });

  const shops: Shop[] = [
    shop("s1", "Quad Prints", "Kemi Adeyemi", demo.shopEmail, "SOPS Complex, ground floor",
      { distanceKm: 0.4, rating: 4.8, reviews: 212, turnaroundMin: 10, hours: sundayHours() }, 30, 120),
    shop("s2", "SwiftCopy Press", "Chidi Nwosu", "hello@swiftcopy.example.com", "Student Union Building",
      { distanceKm: 0.9, rating: 4.6, reviews: 148, turnaroundMin: 15, hours: sundayHours() }, 25, 130),
    shop("s3", "Lectern Prints", "Bisi Alao", "desk@lectern.example.com", "University Library, ground floor",
      { distanceKm: 1.4, rating: 4.9, reviews: 96, turnaroundMin: 20, intake: "closed" }, 35, 150),
    shop("s4", "Gate House Copies", "Yusuf Danladi", "team@gatehouse.example.com", "Back Gate, Eziobodo",
      { verification: "pending", reviews: 0, rating: 0, joinedAt: now - day, documents: [{ name: "Business registration", status: "pending" }, { name: "Proof of address", status: "pending" }], reviewedBy: undefined }, 30, 140),
    shop("s5", "Faculty Print Point", "Amaka Obi", "point@facultyprint.example.com", "SMAT Building",
      { verification: "under_review", reviews: 0, rating: 0, joinedAt: now - 3 * day, documents: [{ name: "Business registration", status: "verified" }, { name: "Proof of address", status: "pending" }], reviewedBy: undefined }, 28, 125),
    shop("s6", "Owerri Ink Studio", "Ifeanyi Okeke", "ink@owerristudio.example.com", "SEET Complex",
      { distanceKm: 0.6, rating: 4.5, reviews: 61 }, 30, 120),
  ];

  const student = (id: string, name: string, username: string, email = `${username}@student.example.com`): Student => ({
    id, name, username, email, phone: "+234 802 000 0000", matric: `2403${id.slice(2).padStart(5, "0")}`,
    joinedAt: now - 60 * day, status: "active",
    level: `${100 + (Number(id.slice(2)) % 5) * 100}L`, department: ["Computer Science", "Pharmacy", "Mechanical Engineering"][Number(id.slice(2)) % 3],
    campus: school.campuses[Number(id.slice(2)) % 3].shortName,
  });
  const students = [
    student("st1", "Ada Obi", "adaobi", demo.studentEmail),
    student("st2", "Tunde Bello", "tundeb"),
    student("st3", "Chioma Eze", "chiomae"),
    student("st4", "Musa Ibrahim", "musai"),
    student("st5", "Femi Adebayo", "femia"),
    student("st6", "Ngozi Okafor", "ngozio"),
  ];

  const fees: State["fees"] = [
    { version: 1, effectiveFrom: now - 120 * day, first: naira(100), additional: naira(50), note: "Launch pricing, per document" },
  ];

  const file = (name: string, pages: number, config: Partial<PrintConfig> = {}): DocumentItem => ({
    id: uid("doc"), name, ext: name.split(".").pop() ?? "pdf", pages, sizeBytes: pages * 90_000,
    config: { ...defaultConfig, ...config },
  });

  let number = 2040;
  const order = (
    studentId: string, shopId: string, status: OrderStatus, age: number, files: DocumentItem[], extra: Partial<Order> = {},
  ): Order => {
    const target = shops.find((s) => s.id === shopId)!;
    const createdAt = now - age;
    const path: OrderStatus[] =
      status === "rejected" || status === "cancelled"
        ? ["submitted", status]
        : (["submitted", "accepted", "printing", "ready", "completed"] as OrderStatus[]).slice(
            0, ["submitted", "accepted", "printing", "ready", "completed"].indexOf(status) + 1);
    number += 1;
    return {
      id: `o${number}`, code: `ORD-${number}`, pickupCode: `PK${number}${shopId.toUpperCase()}`, studentId, shopId,
      items: files, note: "", quote: quote(target, files, fees[0]), status,
      payment: status === "submitted" ? "reserved" : status === "rejected" || status === "cancelled" ? "released" : "paid",
      paidWith: studentId === "st1" ? "wallet" : "gateway", createdAt, submittedAt: createdAt,
      readyBy: status === "accepted" || status === "printing" ? now + 45 * minute : undefined,
      events: path.map((step, index) => ({
        at: createdAt + index * Math.min(8 * minute, age / path.length), status: step,
        actor: step === "submitted" ? "Payment confirmed" : target.name,
      })),
      collectedBy: status === "completed" ? target.ownerName : undefined, ...extra,
    };
  };

  const orders: Order[] = [
    order("st1", "s1", "ready", 3 * hour, [file("CSC 301 Assignment.pdf", 12, { finishing: "stapled" })]),
    order("st1", "s2", "rejected", 5 * hour, [file("Lab Report.docx", 8, { color: "colour" })], { reason: "Printer unavailable" }),
    order("st1", "s1", "completed", 2 * day, [file("Seminar Slides.pptx", 24, { sides: "double" })], { rating: 5 }),
    order("st1", "s3", "completed", 6 * day, [file("Final Year Proposal.pdf", 36, { finishing: "spiral" })]),
    order("st2", "s1", "submitted", 4 * minute, [file("GST 102 Notes.pdf", 40, { sides: "double" })], { note: "Please keep pages in order." }),
    order("st3", "s1", "submitted", 9 * minute, [file("Poster Design.png", 1, { color: "colour", paper: "A3" }), file("Brief.pdf", 3)]),
    order("st4", "s1", "accepted", 3 * hour, [file("Course Form.pdf", 2, { copies: 3 })]),
    order("st5", "s1", "printing", 40 * minute, [file("Project Chapter 1.pdf", 22, { finishing: "spiral" })]),
    order("st2", "s1", "ready", 5 * hour, [file("Resume.pdf", 2, { stock: "premium", copies: 5 })]),
    order("st3", "s1", "completed", day, [file("Handout.pdf", 16)]),
    order("st4", "s1", "completed", 3 * day, [file("Thesis Draft.pdf", 80, { sides: "double", finishing: "spiral" })]),
    order("st5", "s1", "completed", 4 * day, [file("Flyers.pdf", 1, { color: "colour", copies: 40 })]),
    order("st2", "s1", "cancelled", 5 * day, [file("Old Notes.pdf", 10)], { payment: "refunded" }),
    order("st6", "s6", "completed", 2 * day, [file("Workshop Manual.pdf", 30)]),
    order("st1", "s2", "submitted", 20 * minute, [file("Course Outline.pdf", 6)]),
  ];

  // The wallet history behind those orders, newest first.
  const history: LedgerEntry[] = [ledgerEntry("funding", naira(5000), now - 8 * day, { studentId: "st1" })];
  for (const item of orders) {
    const at = item.createdAt;
    if (item.paidWith === "gateway") history.push(orderEntry("funding", item, at));
    history.push(orderEntry("reserve", item, at));
    if (item.payment === "released") history.push(orderEntry("release", item, at + minute));
    if (item.payment === "paid" || item.payment === "refunded") history.push(...acceptanceEntries(item, at + minute));
    if (item.payment === "refunded") history.push(...refundEntries(item, at + 2 * minute));
  }
  history.sort((a, b) => b.at - a.at);

  return {
    seededAt: now,
    session: null,
    preferences: { autoShop, pushOrders: true, pushReminders: true, emailReceipts: true, sponsored: true },
    draft: { files: [], note: "" },
    students, shops, orders, fees,
    cases: [
      {
        id: "c1", code: "SUP-1042", category: "Payment or refund", priority: "P2", status: "open",
        subject: "Is my money back after a rejection?", orderId: orders[1].id, requesterId: "st1",
        requesterRole: "student", requesterName: "Ada Obi", createdAt: now - 4 * hour,
        messages: [{ id: "m1", at: now - 4 * hour, author: "Ada Obi", role: "student", text: "My order was rejected. Where is my money?" }],
      },
      {
        id: "c2", code: "SUP-1041", category: "Print quality or fulfilment", priority: "P3", status: "in_progress",
        subject: "Some pages printed faintly", orderId: orders[9].id, requesterId: "st3", requesterRole: "student",
        requesterName: "Chioma Eze", assignee: "Zainab Bello", createdAt: now - day,
        messages: [
          { id: "m2", at: now - day, author: "Chioma Eze", role: "student", text: "Pages 4 to 6 are hard to read." },
          { id: "m3", at: now - 20 * hour, author: "Zainab Bello", role: "admin", text: "Thanks. We have asked the shop to reprint those pages." },
        ],
      },
    ],
    notices: [
      { id: "n1", audience: "student", targetId: "st1", title: "Ready for pickup", body: "Quad Prints has finished your order.", at: now - hour, read: false, orderId: orders[0].id },
      { id: "n2", audience: "student", targetId: "st1", title: "Order rejected", body: "Your money is back in your wallet. Choose another shop.", at: now - 4 * hour, read: false, orderId: orders[1].id },
      { id: "n3", audience: "shop", targetId: "s1", title: "New order", body: "An order is waiting for your decision.", at: now - 4 * minute, read: false, orderId: orders[4].id },
      { id: "n4", audience: "admin", title: "Shop awaiting approval", body: "Gate House Copies submitted an application.", at: now - day, read: false },
    ],
    staff: [
      { id: "sf1", shopId: "s1", name: "Kemi Adeyemi", email: demo.shopEmail, role: "owner", status: "active" },
      { id: "sf2", shopId: "s1", name: "Sola James", email: "sola@quadprints.example.com", role: "operator", status: "active" },
      { id: "sf3", shopId: "s1", name: "Grace Udo", email: "grace@quadprints.example.com", role: "counter", status: "invited" },
    ],
    banks: [{ shopId: "s1", bank: "Sample Bank", number: "0000000000", holder: "Quad Prints" }],
    withdrawals: [{ id: "w1", shopId: "s1", amount: naira(2500), at: now - 7 * day, status: "paid" }],
    campaigns: [
      { id: "a1", title: "Undergraduate research grant", sponsor: "Campus Research Fund", category: "Scholarship", body: "Applications close at the end of the month.", status: "active", impressions: 1840, clicks: 132, destinationUrl: "https://example.com/grant", startDate: "2026-11-01", endDate: "2026-12-31" },
      { id: "a2", title: "Design internship", sponsor: "Studio North", category: "Internship", body: "Three month paid placement for students.", status: "paused", impressions: 920, clicks: 41, destinationUrl: "https://example.com/internship", startDate: "2026-11-10", endDate: "2027-01-15" },
      { id: "a3", title: "Campus hackathon", sponsor: "Tech Hub", category: "Hackathon", body: "A weekend build event with prizes.", status: "pending", impressions: 0, clicks: 0, destinationUrl: "https://example.com/hack", startDate: "2026-12-10", endDate: "2026-12-20" },
    ],
    admins: [
      { id: "ad1", name: "Zainab Bello", email: demo.adminEmail, role: "super", status: "active", lastLogin: now - hour },
      { id: "ad2", name: "David Okon", email: "finance@example.com", role: "finance", status: "active", lastLogin: now - day },
      { id: "ad3", name: "Ruth Afolabi", email: "verify@example.com", role: "verification", status: "active", lastLogin: now - 2 * day },
      { id: "ad4", name: "Peter Eke", email: "support.agent@example.com", role: "support", status: "disabled" },
      { id: "ad5", name: "Amina Yusuf", email: "growth@example.com", role: "marketing", status: "invited" },
    ],
    reps: [
      { id: "r1", name: "Daniel Ojo", email: "daniel@example.com", area: "SOPS and SMAT", status: "active", phone: "+234 803 000 0001", campus: "SOPS", referrals: 48, shopsOnboarded: 3, joinedAt: now - 70 * day },
      { id: "r2", name: "Blessing Uche", email: "blessing@example.com", area: "SEET and Eziobodo", status: "active", phone: "+234 803 000 0002", campus: "SEET", referrals: 31, shopsOnboarded: 2, joinedAt: now - 50 * day },
      { id: "r3", name: "Emeka Obi", email: "emeka@example.com", area: "SMAT", status: "pending", phone: "+234 803 000 0003", campus: "SMAT", referrals: 0, shopsOnboarded: 0, joinedAt: now - day },
    ],
    announcements: [
      { id: "an1", title: "Exam week hours", message: "Some shops are opening later this week.", audience: "students", channel: "push", at: now - 2 * day, reach: 640, status: "published", publishAt: now - 2 * day },
    ],
    audit: [
      { id: "au1", at: now - 5 * day, actor: "Zainab Bello", action: "Published fee version 1", target: "Platform fee" },
      { id: "au2", at: now - 3 * day, actor: "Ruth Afolabi", action: "Started review", target: "Faculty Print Point" },
    ],
    wallets: [{ studentId: "st1", bank: walletProvider.bank, number: "0123456789", accountName: "Ada Obi" }],
    ledger: history,
    config: {
      maintenance: false, bannerEnabled: false, bannerText: "Printing may be slower during exam week.",
      forceUpdate: false, minVersion: "1.0.0", maxUploadMb: 25, retentionDays: 30,
      serviceFeePercent: 2.5, acceptanceWindowMins: 15, autoCancelMins: 45, fileTypes: ["pdf", "docx", "pptx", "jpg", "png"],
      paymentMethods: ["card", "bank transfer", "wallet"], pushEnabled: true, emailEnabled: true,
      maintenanceMessage: "We are making improvements and will be back shortly.",
    },
    universities: [
      { id: "un1", name: school.name, shortName: school.shortName, type: school.type, state: school.state, status: "live",
        notes: "Pilot campus. Shops are verified before students see them." },
      { id: "un2", name: "Expansion University A", shortName: "EUA", type: "State", state: "Abia", status: "onboarding", notes: "Shops are being verified." },
      { id: "un3", name: "Expansion University B", shortName: "EUB", type: "Private", state: "Rivers", status: "planned" },
    ],
    campuses: school.campuses.map((c, i) => ({
      id: c.id, universityId: "un1", name: c.name, shortName: c.shortName, state: school.state, address: c.address,
      repName: ["Daniel Ojo", "Blessing Uche", "Emeka Obi"][i], status: "active" as const,
    })),
  };
}

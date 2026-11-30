# PrintAmFast: Discovery Document

> Print. Pay. Pick Up. No Queue.

Written 30 November 2026. Nothing in the product has been built yet.

## Contents

1. [How to read this](#1-how-to-read-this)
2. [The product in one page](#2-the-product-in-one-page)
3. [PRD walkthrough](#3-prd-walkthrough)
4. [Customer app (mobile mockup)](#4-customer-app-mobile-mockup)
5. [Print shop Business Portal](#5-print-shop-business-portal)
6. [Admin portal](#6-admin-portal)
7. [Order lifecycle and actions](#7-order-lifecycle-and-actions)
8. [Design system](#8-design-system)
9. [Conflicts between PRD and mockups](#9-conflicts-between-prd-and-mockups)
10. [Bugs and gaps found](#10-bugs-and-gaps-found)
11. [Design patterns to discuss (my proposals)](#11-design-patterns-to-discuss-my-proposals)
12. [Open decisions](#12-open-decisions)
13. [Machine and Expo setup](#13-machine-and-expo-setup)

---

## 1. How to read this

| Surface | Mockup | Planned stack |
|---|---|---|
| Student mobile app | https://pastoral-print-go-fast.base44.app/ | Expo + React Native |
| Admin portal | same site, under `/admin` | Next.js |
| Print shop Business Portal | https://print-fast-partner.base44.app/ | Next.js, installable PWA |

**Evidence labels**

- **Live**: opened and observed in a browser while signed in.
- **Code**: read from the app's public client bundle, not seen rendered.

**Limits of this exploration**

- It was read-only. No order was placed, and no accept, reject, save, toggle or publish action was performed. What those actions do is inferred from code and on-screen copy.
- States that need data we did not create (uploaded files, a filled checkout, a customer order detail) are labelled **Code**.
- Dialogs are from code unless marked otherwise.
- The protected routes were not tested while signed out.
- Backend rules, database permissions and security were not tested.

---

## 2. The product in one page

A campus print-ordering platform. A student uploads a document, picks a print shop, sets print options, pays, tracks the order and collects it without queueing. Shops manage orders digitally. The platform takes a per-document fee.

**Users:** student, shop owner, shop staff, platform support, campus operations admin, platform admin, founder, developer.

**Rollout:** a controlled pilot on one campus, expanding only with evidence.

**Four parts:** student app, shop Business Portal, admin portal, and one shared backend that owns all the truth (price, fee, payment, order state, queue time, balances). The two mockups cover the three front ends. **There is no shared backend yet: the two mockups do not share any data.**

---

## 3. PRD walkthrough

Source: *PrintAmFast Master PRD, Sections 01-20*, v1.0 Working Draft, 29 November 2026, 16 pages. It calls itself a consolidated reconstruction that needs team review and founder decisions. It also says it does not replace screen specs, API contracts, ERDs, security assessment, legal advice or test plans.

Status words used by the PRD: **Confirmed**, **Recommended/proposed**, **Open decision**.

### 01 Product overview
Problem: physical queues, WhatsApp ordering, repeated price haggling, unclear turnaround, wasted trips. Principles: convenience, affordability, clarity, reliable status, fair queueing, privacy, shop choice, financial transparency, measured growth.

### 02 Business model
- **Confirmed fee:** ₦100 for the first document, +₦50 for the second, +₦50 for the third (3 documents = ₦200). Per document, not per page.
- Open: 4th document onward, caps, copies, reprints, discounts, promotions.
- Fee rules must be versioned and effective-dated config, not hard-coded in the frontend.
- Checkout shows print charges + platform fee + other disclosed charges - discounts. Example: ₦1,500 + ₦200 = ₦1,700.
- Secondary revenue: clearly labelled sponsored placements. Ads never touch documents or affect shop ranking.
- Material spending needs founder approval.

### 03 Goals and KPIs
- North Star: **weekly successfully fulfilled print orders** (paid, fulfilled, confirmed collected).
- Funnel: visit → registration → shop discovery → upload/configure → quote → payment → acceptance → ready → pickup.
- Pilot hypotheses: 3-5 shops, 100-300 users, 100+ completed orders, completion and acceptance ≥90%, payment ≥95%, upload ≥98%, collection verification and print accuracy ≥95%, CSAT ≥4/5, repeat use ≥25%.
- Guardrail: no unresolved critical payment, integrity, privacy, security or wrong-collection issue at the pilot gate.

### 04 Scope
| Part | MVP contents |
|---|---|
| Student app | register/login, profile/campus, shop discovery, upload, configuration, quote, payment, tracking, collection, history, notifications, support, sponsored items |
| Business Portal | onboarding/profile, approval state, services/pricing, hours/availability, inbox, accept/reject, queue/status, pickup, staff invites and roles, basic finance |
| Admin Portal | dashboard, shop/student/order oversight, approvals, support/disputes, payment/refund visibility, fee config, sponsored content, analytics, audit |
| Backend | auth/RBAC, campuses/shops, private documents, quote/order lifecycle, payment verification, fees, ledger, refunds/withdrawals, collection, notifications, support, ads, analytics, audit |

- **P0:** ordering, payment, fulfilment, collection, security.
- **P1:** recommendations, QR, basic ads, scheduled orders, analytics.
- **P2:** AI, advertiser portal, loyalty, referrals, advanced BI, dynamic pricing.
- **Excluded:** delivery, running our own printing, social network, silent rerouting, editable timestamps, cross-shop staff, client-authoritative payment, unapproved shops.

### 05 Roles and permissions
- Student: only their own account, documents, orders, payments, receipts, support.
- Shop owner: shop profile, hours, services, prices, orders, finance, withdrawals, bank details, staff.
- Staff (e.g. Order Operator, Shop Manager): individual invited accounts, shop-scoped, no owner finance by default, actions attributed.
- Platform: support (assigned cases), campus ops (campus-scoped), admin, founder (high-impact config), developer (restricted in production).
- Rules: backend-enforced RBAC, least privilege, tenant isolation, revocation, no shared logins, audited privileged actions.

### 06 Core journeys
- **Student:** register → campus → shop → upload → configure → quote → pay → server verifies → shop processes → track → ready → verify collection → review or report.
- **Queue:** immutable server timestamp with deterministic tie-break. Proposed 2-minute acceptance window with reminder near 60s, only while the shop is open and accepting. Closed shops do not time out orders.
- **Rejection or timeout:** notify student, who picks another shop or a refund. No silent rerouting.
- **Fulfilment:** accept → queued/processing → quality check → ready → collection confirmation → complete. **Username is the primary pickup lookup, QR optional.** Never auto-mark collected.
- **Scheduled orders:** students may submit while shops are closed. Rules to be defined.
- **Policy still needed:** cancellation before and after printing, uncollected jobs, deadlines, disposal, refunds, reprints, evidence, appeals.

### 07 Functional requirements
Identity and campus; shop onboarding, catalogue, hours, accepting/paused/closed, staff; secure upload with preview, retry/resume and limits; options (copies, page range, colour, size, orientation, sidedness, finishing); quote snapshot, payment, server-driven lifecycle, receipt, refund, history; ledger, bank, withdrawal, reconciliation, support, ads; admin oversight and audit. Every requirement needs an ID, priority, owner and test. P0 cannot close without passing tests.

### 08 Architecture
- Says **"Flutter Student App"** (we are using Expo/React Native, so the PRD needs updating).
- Responsive shop portal, admin portal, one shared backend.
- Recommended modular monolith: identity, campus/shop, documents, catalogue/pricing, orders, payments, finance, shop operations, notifications, support, ads, analytics, audit.
- Relational database, private object storage, job queue, optional realtime with polling fallback.
- **Client authority boundary:** the frontend displays and submits commands. It never decides price, fee, payment success, order state, shop ownership, queue time, balance or permission.
- Open: backend framework, database, auth, hosting, storage, queue, realtime, gateway, analytics, logging, region, budget.

### 09 Non-functional
Initial screen ≤4s; API p95 ≤1s; lists ≤3s; low-bandwidth friendly with safe retry and no false success; 99.5% monthly uptime; planning load 1,000 users / 100 concurrent / 10,000 orders; Android 10+; WCAG 2.2 AA aspiration; integer money; store UTC, display WAT; idempotency; RPO ≤24h, RTO ≤8h; SEV1 15m, SEV2 1h, SEV3 one business day.

### 10 UI/UX
Polished and trustworthy, "not a generic school portal". Background `#F8FAFC`, cards `#FFFFFF`, primary `#2563EB`, CTA `#F97316`, text `#0F172A`, secondary `#64748B`. Tokens for type, spacing, radii, elevation, status. Required states: loading, empty, offline/stale, upload progress, success, failure, uncertain payment, disabled, permission denied, retry, destructive confirmation. Student phone-first; shop mobile/tablet/desktop, optimised for a busy counter; admin desktop-first.

### 11 Data
PostgreSQL recommended. Entities: User, Campus, Shop, ShopService, OperatingSchedule, StaffMembership, Role/Permission, Invite, Document, DocumentAccess, Order, OrderItem, PrintConfiguration, Quote, StatusEvent, PaymentAttempt, Payment, Refund, LedgerAccount/Transaction/Entry, ShopEarning, Settlement, Withdrawal, BankAccount, SupportCase/Message/Evidence, SponsoredCampaign, AdEvent, Notification, AuditEvent. Snapshot prices, fee version and configuration on each order. Append-only ledger; fix errors with reversals. No public document links.

### 12 API and integrations
REST `/api/v1`, signed uploads, short-lived signed download URLs, NGN gateway with signed webhooks, server verification, idempotency and refunds; durable notification queues; stable error codes and request IDs.

### 13 DevOps
Separate dev/staging/prod; protected branches; CI gates (lint, tests, security, build); founder approval to release; backups and restore drills; cost tracking; founder keeps repo, domain and credentials.

### 14 Security and privacy
TLS, server RBAC, private documents, MFA recommended for admins, rate limits, scanning, no raw card storage. Threats include IDOR, tenant leakage, malicious files, QR misuse, payment spoofing, insider misuse. Review under the Nigeria Data Protection Act 2023 with qualified counsel.

### 15 Payments and settlement
Quote → pending order → payment reference → gateway → verification/webhook → ledger → eligible for fulfilment. States include created, initiated, pending, success, failure, abandoned, cancelled, reversed, refunded, under review. Double-entry ledger recommended. **Settlement model is open** (split settlement, platform collect and pay out, or direct to shop). The PRD says not to presume the platform may hold funds.

### 16 Notifications
In-app record, push for urgency, email/SMS as fallback. Student, shop and admin event lists. Preferences and quiet hours. No document details on lock screens. A notification is never the source of truth.

### 17 Support and disputes
Shared module across all three apps. Statuses: Submitted, Open, Assigned, In Progress, Awaiting, Escalated, Resolution Proposed, Resolved, Closed, Reopened, Rejected, Withdrawn. Proposed SLAs: P1 15 min; P2 1h; P3 8 business hours; P4 1 business day. Evidence, resolution authority limits, appeals.

### 18 Analytics
Backend events with documented names; founder dashboard; funnel, retention, operations, finance, ads, support and technical health. Analytics can never change order or money data.

### 19 Launch
Phases: 0 build readiness, 1 internal testing, 2 shop onboarding, 3 closed beta, 4 campus pilot (4-8 weeks suggested), 5 expansion review. Go/no-go checklist.

### 20 Risks and decisions
Risk score = probability x impact (1-25). Key risks: low adoption, shop reliability, wrong pricing, upload failures, duplicate payments, unclear settlement, document exposure, unfair queue, disputes, cost, provider outages, developer dependency. Record architecture decisions (ADRs) and keep traceability from requirement to release.

### Sign-off prerequisites
Resolve settlement flow, refund/cancellation, document retention, staff permissions, acceptance timeout, uncollected jobs, support coverage and launch campus. Turn P0 into tickets. Approve architecture, ERD, API contract, design system, order state machine and money flow.

---

## 4. Customer app (mobile mockup)

Base44-hosted single-page app. Footer: "Concept preview with sample partner shops". No web manifest or service worker.

**Navigation:** bottom bar with Home, Orders, **New** (raised orange button → upload), Shops, Profile. The order flow shows a stepper: **Upload → Settings → Shop → Pay**.

**Routes:** `/login`, `/register`, `/forgot-password`, `/reset-password`, `/mfa`, `/`, `/upload`, `/print-settings`, `/shops`, `/shops/$shopId`, `/checkout`, `/order-confirmed?orderId=`, `/orders`, `/orders/$orderId`, `/profile`, `/shop`.

### 4.1 Auth
| Page | Contents | Evidence |
|---|---|---|
| Login | "Welcome back", Google, email, password, forgot password, create account | Live |
| Register | email, password, confirm, verification code, resend | Code |
| Forgot password | email, "we'll send you a link" | Code |
| Reset password | new password; invalid-link state | Code |
| MFA | authenticator QR or SMS code, enable/disable | Code |

### 4.2 Home `/` (Live; notification sheet is Code)
- Header: "Hi, {first name}", bell, avatar → profile.
- Bell opens a right-side sheet "Notifications", empty state "Nothing yet". Items derive from up to 6 active or problem orders; ready orders show the pickup code.
- Orange card "Upload a document: PDF, DOCX or images, up to 25 MB".
- "Your activity, last 7 days":
  - Active order card with countdown and progress ring (pending 28%, printing 62%, ready 94%, completed 100%, issue 12%), or "No order in progress".
  - Orders bar chart (total, in queue, ready), pages-printed line chart, latest 4 activities.
- "Nearby print shops" carousel: image, turnaround, rating, price per page, Closed badge, See all.
- Numbers count up, respecting reduced motion.

### 4.3 Upload `/upload` (empty state Live; file states Code)
- Drop zone or browse. Accepts pdf, doc, docx, ppt, pptx, jpg, jpeg, png (on-screen copy omits PowerPoint).
- 25 MB limit with error toast. Multiple files. Private upload.
- Each file: **page count entered by hand** (default 1), remove, preview (PDF frame, or image with 60-200% zoom, open link).
- Note: "Files are stored privately and shared only with the shop you pick."
- Continue is disabled until a file exists.

### 4.4 Print settings `/print-settings` (empty state Live; form Code)
| Setting | Options |
|---|---|
| Copies | 1-99 |
| Paper size | A4, A3, A5 |
| Colour | B&W, full colour |
| Sides | single, double |
| Paper | standard 80gsm, premium 100gsm (+₦10) |
| Finishing | none, stapled (+₦50), spiral bound (+₦350) |

Shows an estimate using the cheapest open shop, then "Choose a print shop". One set of settings applies to every file in the order.

**Mockup price formula (computed on the client):**
- rate = (colour ? colour price : B&W price) x size factor (A4 1, A3 1.8, A5 0.7)
- billed = ceil(pages / (double-sided ? 2 : 1)) x copies
- total = round(billed x rate) + (paper extra + finishing extra) x copies
- **No platform fee.**

The draft order is kept in browser session storage.

### 4.5 Shops `/shops` (Live)
- "Compare prices around campus". Filter: Open now / All shops. Sorted by price.
- Card: photo, location and distance, rating and count, minutes, B&W price per page (or "Your order" total once files exist), button "Add file" or "Choose". Subtitle shows page and copy counts when files exist.

| Sample shop | Location | Distance | Rating | Minutes | B&W |
|---|---|---|---|---|---|
| Mega Print Hub | Faculty of Science, Block B | 0.4 km | 4.8 (212) | 10 | ₦30 |
| SwiftCopy Press | Student Union Building | 0.9 km | 4.6 (148) | 15 | ₦25 |
| Lectern Prints | Main Library, ground floor | 1.4 km | 4.9 (96) | 20 | ₦35 |

### 4.6 Shop detail `/shops/$shopId` (Code; broken live)
Hero image, open/closed badge, verified icon, distance, rating, description, turnaround, B&W from-price, services chips, price list (B&W, colour, A3 surcharge), availability, Google Maps directions, **Print here** (disabled when closed).
**Bug:** the URL changes but the shop list keeps rendering.

### 4.7 Checkout `/checkout` (empty state Live; filled state Code)
- Shop card with Change, ready-in time, documents with spec chips.
- Payment: **Pay on pickup** (default) or card payment through Stripe.
- Note for the shop.
- Breakdown: sides at rate, paper and finishing, total.
- Placing the order: the client creates the order record directly (reference `PAF-######`, pickup code `PF-XXXXXX`, status pending, shop, documents, specs, total, payment method, notes, student name, timeline). Card payment then calls a checkout function and redirects.

### 4.8 Order confirmed `/order-confirmed` (not-found state Live; success Code)
"Your order is in!", reference, status, shop, time, documents, total, collect-at, Track order / View orders / Back home. Without an ID: "This order could not be found."

### 4.9 My orders `/orders` (Live)
Tabs **Active** (pending, printing, ready, issue) and **History**, with counts. Empty: "No active orders" with "Start an order". Cards: shop, reference, date, status, document, pages x copies, total, pickup code when ready.

### 4.10 Order detail `/orders/$orderId` (Code)
Realtime updates; payment toasts; status card; large pickup code with Copy when ready; problem and cancellation messages; timeline (placed → printing → ready → collected); collect-from; open documents by signed link; specs; notes; total and payment badge; "Pay now" for unpaid card orders; PDF receipt when paid or completed; **Cancel** only while pending.

### 4.11 Profile `/profile` (Live)
Avatar, name, email, order count, amount spent. Links: My orders, Browse shops, Print partner dashboard, How it works (4 steps). Two info notes. Sign out.

### 4.12 In-app shop dashboard `/shop` (empty state Live; rest Code)
A small partner view linked by owner email ("No shop linked to you yet" on our account). Queue/printing/ready counts, today's total, Accept & print (blocked while a card order is unpaid), Mark ready, pickup code verify (compared on the client), File issue, settings sheet (open toggle, name, location, prices, turnaround). Superseded by the Business Portal; I suggest dropping it from the student app.

---

## 5. Print shop Business Portal

All pages below were opened live. Pages take roughly 8-10 seconds to load. Auth screens match the customer app. **No manifest or service worker, so it is not yet a PWA.** The test account came with an auto-created demo shop at University of Lagos, Akoka, with 17 orders.

### 5.1 Shell
- **Sidebar** (260px, collapsible to 76px, remembered):

| Group | Pages |
|---|---|
| Workspace | Overview `/` |
| Order management | All Orders `/orders`, New Orders `/new-orders`, Printing Queue `/printing-queue`, Ready for Pickup `/ready-for-pickup`, Order History `/order-history` |
| Business | Services & Pricing `/services`, Analytics & Earnings `/analytics` |
| Shop | Profile `/profile`, Availability `/availability` |
| Account | Notifications `/notifications`, Settings `/settings`, Help `/help` |

- Orange count badges on New, Queue, Pickup and Notifications. Shop card at the bottom.
- **Header:** breadcrumb, search by order ID or student, Accepting/Paused toggle, help, bell, avatar menu.
- **Mobile:** drawer plus bottom bar (Overview, Orders, Queue, Pickup, Profile).
- Error state: "We could not load your shop ... Try again".

### 5.2 Overview `/`
Blue hero (greeting, date, campus, verified, pause/resume). KPIs: new, in progress, ready, completed today, today's sales, pending earnings. "Needs your attention" with oldest ages. 7/30-day received vs completed chart. Tabbed mini table (New, Printing, Ready). 7-day revenue, status breakdown, quick actions. Refreshes every 60s.

### 5.3 All Orders `/orders`
Refresh, search, filters (status, colour type, Today/All/7/30 days), sort (newest, oldest, amount), reset. Columns: order, student, document, pages, copies, amount, status, date, view. 10 per page.

### 5.4 New Orders `/new-orders`
Cards with code, student, time, amount, PAID, document and specs, instructions, phone, pickup note. Actions: **Accept**, **Reject**, **Inspect document** (preview dialog), **Full details**. Empty: "Inbox is clear".

### 5.5 Printing Queue `/printing-queue`
Counts: active, awaiting printing, printing, delayed (accepted over 2 hours ago). **Start printing** → **Mark ready for pickup**. View document.

### 5.6 Ready for Pickup `/ready-for-pickup`
**Mark as collected** → "Confirm handover" dialog. **No username or code check.**

### 5.7 Order History `/order-history`
Completed, rejected, cancelled. Search, status, date range (default 30 days). Note that download links expire after 10 minutes, plus a retention note. Table scrolls sideways on mobile.

### 5.8 Order detail `/orders/{id}`
Header, amount, payment state, next actions, rejection reason. Document (type, size, pages, secure 10-minute link). Specs (paper, colour, sides, copies, pages, orientation, binding, finishing), instructions, pickup note. Price breakdown. Timeline. Student name, matric number, phone ("payment details never shared"). On the sample order, ₦2,040 printing + ₦360 additional = ₦2,400, which does not reconcile with the shop's price list.

### 5.9 Services & Pricing `/services`
Student-view preview, Add service. Notice: price changes apply to future orders only; shops cannot change commission.

| Category | Service | Price |
|---|---|---|
| Printing | B&W A4 | ₦50/page |
| Printing | Colour A4 | ₦150 |
| Printing | B&W A3 | ₦100 |
| Printing | Colour A3 (hidden) | ₦300 |
| Printing | Double-sided A4 | ₦80 |
| Finishing | Spiral binding | ₦500 |
| Finishing | Lamination | ₦300 fixed |
| Document | Photocopy | ₦30/copy |
| Document | Scan | ₦200/document |

Availability toggle per service. Edit dialog: name, category, size, colour type, unit, price (steps of ₦10), description, available, price change indicator, two-step delete, "Publish changes".

### 5.10 Analytics & Earnings `/analytics`
Ranges: today, week, month, 30 days, custom. Sample values: 17 orders, 5 completed, 1 rejected, 1 cancelled, ₦41,300 sales, ₦2,429 average, 13.7h average completion, 92% acceptance. Earnings: gross ₦41,300, **10% commission** -₦4,130, net ₦37,170, pending ₦8,460, settled "Not yet available". Charts: sales, orders, status, popular services, colour split, peak hours, repeat customers.

### 5.11 Shop Profile `/profile`
Logo (public file), name, owner, phone, email, turnaround hours, map search, description (600 characters). Locked verified details (university, campus, address, verification). Live "How students see you" preview. Save.

### 5.12 Availability `/availability`
Intake: **Accepting / Temporarily unavailable / Closed**, saved immediately; accepted orders must still be fulfilled. Weekly hours (sample: Mon-Thu 08-18, Fri 08-17, Sat 09-15, Sun closed). Special and holiday hours. Save hours.

### 5.13 Notifications `/notifications`
Types: order, payment, pickup, system, verification. Unread dot, click to read and open, mark all read. Sample copy mentions a Friday payout schedule.

### 5.14 Settings `/settings`
Account card, edit business details, password reset link, sign out. Staff & roles: "Not available yet" (Owner active; Manager, Print Operator, Counter Staff coming soon).

### 5.15 Help `/help`
Printing workflow, payments and settlement (students pay in app, 10% commission, no payout history), verification, order/payment issues, contact (Mon-Sat 8am-6pm).

### 5.16 Server behaviour (Code)
About 16 server functions behind auth middleware; the dashboard queries are cached and invalidated after actions; each document link is fetched per order.

---

## 6. Admin portal

At `/admin` on the customer app. **The data is mock, held in memory; changes do not persist.** In code, the admin routes sit outside the signed-in route group, so they appear to have **no auth guard** (not tested signed out). Our ordinary account could open it.

### 6.1 Shell
Collapsible sidebar (256/76px), signed-in label "Super Admin", breadcrumbs, global search (does nothing), university selector, help, bell.

| Group | Pages |
|---|---|
| Overview | Dashboard |
| Marketplace | Print Shops, Orders, Students, Universities & Campuses |
| Operations | Campus Representatives, Verification & Onboarding, Disputes & Support |
| Business | Analytics & Reports, Revenue & Transactions |
| Platform | Notifications & Announcements, App Configuration, Admin Users & Permissions, Audit Logs, Settings |

### 6.2 Dashboard (Live)
Date range (today, 7d, 30d, month, custom). KPIs: orders 14,590, transaction value ₦38,240,000, active shops 67, students 26,470, pending verifications 9, platform revenue ₦4,590,000. Charts: orders (current vs previous), activity by university, revenue, status donut. Recent orders with status filter. Activity feed.

### 6.3 Print Shops (list Live; detail Code)
- List: totals (14, 9 verified, 3 pending, 13 active, 1 suspended), search, university and verification filters (verified, pending, under review, rejected, suspended), table, 8 per page.
- Detail tabs: Overview (info, map), Orders, Performance (revenue, completion time, cancel and rejection rates, rating), Services & Pricing, Verification (registration document, shop and interior photos, owner ID, onboarding rep).
- Actions: approve and activate, reject, suspend, reactivate, edit, flag.

### 6.4 Orders (list Live; detail Code)
- List: totals, search, status and payment (paid, pending, failed, refunded) filters, 4 pages.
- Detail: badges, 5-step timeline, payment with **12% platform fee** and net to shop, student, shop, document, specs.

### 6.5 Students (list Live; detail Code)
List: totals, search, university filter. Detail: profile, spend, suspend/reactivate, investigate, activity, order and payment history.

### 6.6 Universities & Campuses (list Live; detail Code)
List: FUTO, UNIZIK, UNILAG, UNN, LASU active; OAU pending; UI inactive. Add university. Detail: edit, add campus, activate/deactivate, map, shops, reps, orders.

### 6.7 Campus Representatives (list Live; detail Code)
Add representative, table. Detail: stats, contact, assign university, suspend/reactivate, shops onboarded, verification history. **This role is not in the PRD.**

### 6.8 Verification & Onboarding (Live)
Pipeline: information collected → awaiting review → under verification → approved / rejected. Card actions: approve and activate, request info, reject, review.

### 6.9 Disputes & Support (Live)
New ticket; counts; tickets with category, order, priority (Low to Urgent), status (Open, In Progress, Awaiting Response, Resolved, Closed), assignee.

### 6.10 Analytics & Reports (Live)
Students, shops, universities, retention; growth, orders by university, revenue trend, popular services.

### 6.11 Revenue & Transactions (Live)
Transaction value, platform revenue, paid/pending/refunded/failed counts; table with provider (Stripe or Paystack) and fee.

### 6.12 Notifications & Announcements (Live)
Compose (title, message, audience: all students, all shops, one university, selected shops; channel: push, email, in-app banner), publish, history (sent, scheduled, draft, reach).

### 6.13 App Configuration (Live)
Maintenance mode, announcement banner, force update, minimum version 1.4.0, max upload 25 MB, **platform fee 12%**, formats PDF/DOCX/JPG/PNG, support phone. Save.

### 6.14 Admin Users & Permissions (Live)
Add admin. Roles: Super Admin, Operations, Finance, Verification Officer, Support. Status, last login.

### 6.15 Audit Logs (Live)
Search and filter; actor, action, target, old → new value, reason, date (includes a fee change from 10% to 12%).

### 6.16 Settings (Live)
Platform name, currency NGN, timezone Africa/Lagos, support email.

---

## 7. Order lifecycle and actions

### Status names today
| PRD | Customer app | Business Portal | Admin |
|---|---|---|---|
| submitted (awaiting acceptance) | pending ("In queue") | new | pending |
| accepted | none | accepted | accepted |
| queued / processing | printing | printing | printing |
| quality check | none | none | none |
| ready | ready | ready | ready |
| collected / complete | completed ("Collected") | completed | completed |
| rejected / timed out | issue ("File issue") | rejected | rejected |
| cancelled | cancelled | cancelled | cancelled |

### Shop actions (Business Portal)
| From | Action | To |
|---|---|---|
| new | accept | accepted |
| new | reject (printer unavailable, material unavailable, too busy, document problem, other + 200-char note) | rejected |
| accepted | start printing | printing |
| printing | mark ready | ready |
| ready | mark collected (confirm dialog) | completed |

### Proposed single state machine (for discussion)

```
draft → awaiting_payment → submitted ──accept──▶ accepted → printing → ready ──verify──▶ completed
              │                │ reject / timeout
              ▼                ▼
          cancelled        rejected / expired → student: choose another shop, or refund
```

- Keep payment status in its own field, separate from order status.
- Only the server changes state, and each change writes a StatusEvent with actor and time.
- "Quality check" can be a shop checklist step rather than a student-visible status.
- Disputes are support cases linked to an order, not an order status.

---

## 8. Design system

Font: **Inter** everywhere. Icons: lucide. Web components: Tailwind with Radix/shadcn. Charts: recharts.

| Token | Value |
|---|---|
| Background | `#F8FAFC` (HSL 210 40% 98%) |
| Card | `#FFFFFF` |
| Primary | `#2563EB` (HSL 221 83% 53%) |
| CTA accent | `#F97316` |
| Text | `#0F172A` (HSL 222 47% 11%) |
| Secondary text | `#64748B` |
| Border | HSL 214 32% 91% |
| Base radius | 1rem |
| Dark mode | tokens exist (background 222 47% 7%, primary 217 91% 60%) |

Admin uses its own set: primary `#2457F5`, success `#16A34A`, warning `#F59E0B`, danger `#DC2626`, info `#0BA5EC`.

| Surface | Character |
|---|---|
| Student app | 24px rounded cards, pill buttons, dark secondary buttons, orange primary action, raised centre button, stepper, dashed empty states |
| Business Portal | tighter corners, uppercase tracked labels, blue primary, dense tables, orange badges |
| Admin | dense tables, soft stat cards |

Status chips use amber, blue, emerald, slate and red. Status must never rely on colour alone (PRD).

---

## 9. Conflicts between PRD and mockups

| Topic | PRD | Student app | Business Portal | Admin |
|---|---|---|---|---|
| Platform fee | ₦100 / ₦50 / ₦50 per document | none | 10% commission | 12% (was 10%) |
| Payment | prepaid, server verified | pay on pickup or Stripe | assumes prepaid | Stripe and Paystack shown |
| Pickup check | username, optional QR | pickup code | none | n/a |
| Pricing model | server quote with snapshot | per-shop B&W/colour with multipliers | service catalogue per item | B&W, colour, A3 multiplier, extras |
| Turnaround | n/a | minutes | hours | minutes average |
| Mobile stack | Flutter | (we chose Expo) | | |
| Page count | server validated | typed by student | shown | shown |
| Shop data | one shared backend | own sample shops | own demo shop | own mock data |

The student mockup is **client-authoritative** (price, page count, order creation, status changes, pickup verification). The PRD forbids this, so treat the mockups as visual and flow references only, never as logic to copy.

---

## 10. Bugs and gaps found

### Bugs
| # | Where | Issue | Evidence |
|---|---|---|---|
| B1 | Student app | Shop detail URL renders the shop list | Live |
| B2 | Admin | All five detail routes (shops, orders, students, reps, universities) render the list | Live |
| B3 | Admin | "Invalid Date" in orders and revenue | Live |
| B4 | Admin | Counts disagree (universities 6 vs 7; shops 67, 66, 14) | Live |
| B5 | Admin | No auth guard on admin routes | Code, not tested signed out |
| B6 | Portal | Price breakdown does not match the price list | Live |
| B7 | Student app | Upload copy omits PowerPoint, which is accepted | Code |

B1 and B2 look like the same cause: a parent route that does not render its child.

### Missing compared with the PRD
- Campus selection at registration
- 2-minute acceptance window, reminders, timeout handling
- Reject → choose another shop or refund
- Student support and disputes
- Sponsored placements and ad management
- Shop staff invites and roles
- Ledger, bank details, withdrawals, reconciliation, refunds
- Page range and orientation in the student app
- Multi-document platform fee at checkout
- Username/QR collection verification
- Per-file print settings (not required explicitly, but one setting for all files will hurt)
- Push notifications, notification preferences
- Offline and low-bandwidth states, upload resume
- PWA manifest and service worker

---

## 11. Design patterns to discuss (my proposals)

These are recommendations, not decisions.

1. **One monorepo** (pnpm workspaces + Turborepo): `apps/mobile` (Expo), `apps/portal` (Next.js, shops, PWA), `apps/admin` (Next.js), `packages/shared` (types, validation, state machine, fee rules), `packages/tokens` (colours, spacing, type).
2. **Admin as its own app**, not a route inside the student site, with its own auth and MFA.
3. **Backend first for the contract.** Candidates: (a) Supabase (Postgres, auth, storage, realtime, row-level security) with server functions for money and state changes: fastest to pilot; (b) NestJS modular monolith + Postgres: closest to the PRD's wording, more work.
4. **Server owns truth:** quote, fee, page count, state transitions, pickup verification.
5. **Mobile:** Expo Router, TanStack Query for server data, a small store (Zustand) for the order draft, NativeWind or a token-based style system, push via Expo notifications.
6. **Web:** Next.js App Router, Tailwind + shadcn/ui, TanStack Table, recharts.
7. **Shared UI language, separate components:** share tokens between native and web, do not force one component library across both.
8. **Money as integer kobo**, timestamps in UTC, display in WAT.
9. **Payments:** a Naira gateway (Paystack or Flutterwave to evaluate; check split settlement support). Decide settlement before coding payments.

---

## 12. Open decisions

**Blocking**
1. Is **pay on pickup** allowed? (PRD journey is prepaid.)
2. Fee model: confirm ₦100/50/50 per document, drop the percentage commissions? What happens from the 4th document?
3. Gateway and settlement model.
4. Refund and cancellation policy.
5. Acceptance timeout.
6. Pickup verification: username, code, QR, or a mix.
7. Staff roles in the MVP or later.
8. Document retention and file limits.
9. Uncollected job policy.
10. Launch campus and support coverage.

**Technical**
11. Backend choice and hosting.
12. Sign-in methods (email, Google, Apple, phone).
13. How to count pages for DOCX and PPTX (for example, convert to PDF on the server).
14. Keep the Campus Representative role?
15. Update the PRD from Flutter to Expo.

---

## 13. Machine and Expo setup

### This Mac
| Item | Found |
|---|---|
| Model / OS | MacBookPro15,1 (Intel i7, 16 GB), macOS 15.7.4 |
| Node / npm / pnpm | 26.7.0 / 11.19.0 / 10.33.0 (Node 26 meets Expo's requirement) |
| Watchman | installed |
| Xcode | 26.3, simulators iOS 17.0 and 18.6 |
| Java | 17 installed and set in `JAVA_HOME`; the `java` command still resolves to 11 |
| Android SDK | `/usr/local/share/android-commandlinetools`, platforms 33-36 |
| CocoaPods | 1.16.2 |
| Free disk | about 9 GB (low; it was 5.4 GB earlier in the day) |
| Old global `expo-cli` | still at `/usr/local/bin/expo` (deprecated) |

### Test app
This setup check was later moved into `mobile/`, which is now the student app (see [PROJECT_REPORT.md](PROJECT_REPORT.md)). The results below are for the original default SDK 58 template.

| Check | Result |
|---|---|
| Versions | Expo 58.1, React Native 0.88.1, React 19.3.0 |
| `expo-doctor` | 20/20 passed |
| Bundle export for iOS and Android | succeeded |
| Run on iPhone 15 Pro | **not yet tested** |
| Run on Infinix Hot 60i | **not yet tested** |

The first dependency install timed out on the network; the retry succeeded after 14 minutes.

### Run it on your phones
1. Install **Expo Go** from the App Store (iPhone) and Google Play (Infinix).
2. Put the Mac and both phones on the same network.
3. Start the server:

```bash
cd ~/Desktop/pagepal/mobile && npm start
```

4. iPhone: scan the QR code with the Camera app. Android: scan it from inside Expo Go.
5. If a phone cannot connect, try `npx expo start --tunnel`.

Create new projects with `npx create-expo-app@latest my-app --template default@sdk-58`.

### The important constraint
- SDK 58 needs **Xcode 26.4 or newer** for local iOS builds.
- Xcode 26.4.1 and later need **macOS Tahoe 26.2 or newer**.
- Published compatibility lists show that a 2018 MacBook Pro **cannot run Tahoe**.

So this Mac should not be able to compile SDK 58 iOS apps locally. Options:

| Option | Cost | Notes |
|---|---|---|
| Expo Go on the iPhone | free | enough for most UI and flow work; only the native modules bundled in Expo Go |
| EAS cloud builds | Expo free tier limited; **Apple Developer Program (US$99/year)** to install on a real iPhone | needed for push notifications on custom builds, some payment SDKs and store release |
| Newer Apple silicon Mac | hardware | restores local iOS builds |

Android local builds remain possible. SDK 58 compiles against Android API 37, which is not installed yet.

### Sources
- [Expo SDK 58 changelog](https://expo.dev/changelog/sdk-58)
- [Expo SDK version table](https://docs.expo.dev/versions/latest/)
- [Expo Go on the App Store](https://apps.apple.com/us/app/expo-go/id982107779) (58.0.5, SDK 58, iOS 16.4+)
- [Apple Xcode support table](https://developer.apple.com/support/xcode/)
- [macOS Tahoe compatibility (Macworld)](https://www.macworld.com/article/2644146/macos-26-features-latest-update-release-date-beta.html)

That the Google Play version of Expo Go is on SDK 58 comes from community reports, not an Expo announcement.

### Suggested cleanup (nothing here has been done)
- Free disk space: `~/Library/Caches` (about 14 GB), `~/.npm` (about 4.4 GB), old simulator runtimes (CoreSimulator about 46 GB).
- Remove old CLI: `sudo npm uninstall -g expo-cli`
- In `~/.zshrc`, remove the two lines that point `JAVA_HOME` and `PATH` at JDK 11.
- Optional: Node 24 LTS for team consistency.
- When we need cloud builds: `npm install -g eas-cli`

# Project report: frontend build

Written 30 November 2026. Read this first to understand what is being built. The product research behind it is in [DISCOVERY.md](DISCOVERY.md).

## 1. In one minute

A campus print-ordering product, piloting at one school. A student sends a file from their phone, sets how it should print, picks a shop, pays and collects it without queueing. Shops run their orders on the web. Our team runs the platform from an admin portal.

**What exists now:** the complete frontend, working on demo data saved on the device.
**What does not exist yet:** backend, real sign-in, real payments, file upload to a server, push notifications.

| Surface | Who | Built with | Folder |
|---|---|---|---|
| Mobile app (also builds for the web) | Students | Expo SDK 58, React Native, Expo Router | `mobile/` |
| Shop portal (installable web app) | Shop owners and staff | Next.js 16, Tailwind, DaisyUI | `web/` at `/shop` |
| Admin portal | Platform team | same Next.js app | `web/` at `/admin` |
| Shared | all | plain TypeScript, no dependencies | `shared/` |

## 2. Decisions so far

| Topic | Decision | Who decided |
|---|---|---|
| School | One school, no campus selection and no school name shown in the apps | You |
| Backend (later) | Supabase with Edge Functions | You |
| Sign-in | Email one-time code. Sign up asks for name and email | You |
| Look | Flat, Heroicons, DaisyUI on web, no shadcn, no gradients, no badges, no emojis, no em dashes | You |
| Shape | Buttons and inputs fully rounded, multi-line fields softly rounded, cards 24px | You |
| Layout | Intro, sign-in and hero content centred. Search with a single filter button, choices in a sheet or dialog | You, 30 November |
| Theme | Follows the device until the user picks Light or Dark in settings | You |
| App details | Declared once in `shared/data.ts` | You |
| Fees | ₦100 first document, ₦50 each one after, no commission on shops | PRD for documents 1 to 3; the 4th onward is my assumption, please confirm |
| Payment | Prepaid, by wallet or card/transfer. No pay on pickup | PRD |
| Colours | Blue for structure, deep orange for the main action | PRD. The orange is darker than the PRD's `#F97316` so white text stays readable |
| Pickup | Username first, QR or code also accepted | PRD |

## 3. How the code is organised

```
shared/
  data.ts       company and app details, school, wallet provider, demo accounts
  theme.ts      colours and shape for web and mobile
  brand/        logo-light.svg and logo-dark.svg
  types.ts      all data shapes
  pricing.ts    quote and platform fee
  orders.ts     order state machine, staff permissions, pickup matching
  store.ts      every action the apps can perform (the stand-in backend)
  seed.ts       sample data
  labels.ts     status wording
  format.ts     money (integer kobo) and dates (Lagos time)
scripts/brand.mjs   copies logos into both apps and generates the web theme
web/            shop and admin portals
mobile/         student app
```

**To rename the product:** edit `shared/data.ts`. **To change the logo:** replace the two SVG files. **To change colours:** edit `shared/theme.ts`. Then restart; the brand script runs automatically.

When the backend arrives, `shared/store.ts` is replaced by calls to Edge Functions. The screens stay.

## 4. Running it

### Web

```bash
cd ~/Desktop/pagepal/web && npm run dev
```

### Mobile (iPhone and Infinix with Expo Go)

```bash
cd ~/Desktop/pagepal/mobile && npm start
```

Put the Mac and phones on the same network. Scan the QR code with the iPhone camera, or from inside Expo Go on Android. If a phone cannot connect, run `npx expo start --tunnel`.

### Demo sign-in

On the web, for now, the address picks the sign-in: `/login?u=1` is for print shops (also the default) and `/login?u=0` is for admins.

The email fields are prefilled and the code screen fills itself. The code is `246810`.

| Role | Email |
|---|---|
| Student | `ada.obi@student.example.com` |
| Shop owner | `owner@quadprints.example.com` |
| Order operator | `sola@quadprints.example.com` |
| Counter staff | `grace@quadprints.example.com` |
| Super admin | `ops@example.com` |
| Finance admin | `finance@example.com` |

Signing out keeps all progress. Sign in again, or create a new account, and the data is still there. "Reset demo data" in settings starts over.

## 5. The order journey

```
upload → settings → choose shop → review → pay
   → waiting for shop (2 minutes, 8:00 AM to 10:00 PM; queued otherwise)
        → accepted → printing → ready → verified collection → collected
        → rejected or timed out → send to another shop, or refund
```

- The timer does not run while a shop is closed.
- Only allowed status changes are possible; a shop cannot skip a step.
- Paid orders that are cancelled are refunded. Wallet payments return to the wallet.
- Each order keeps the price and fee version it was quoted with.

## 6. Student app screens

| Screen | What it does |
|---|---|
| Onboarding | Three centred slides, each with its own background and a small flat preview |
| Sign in, sign up, code | Email one-time code |
| Home | Upload, wallet balance, live orders, weekly numbers, nearby shops, one labelled sponsored item |
| Orders | Active and history |
| Print (upload) | Choose files or use a sample, page count, remove |
| Print settings | Copies, page range, colour, sides, size, orientation, paper, finishing, per file or applied to all |
| Choose shop | Your total at each shop; shops that cannot do the job say why |
| Shop detail | Prices, hours, directions |
| Review order | Note to the shop, price breakdown with platform fee |
| Payment | Wallet, or a demo card/transfer that can succeed, stay pending or fail |
| Scan a document | Camera or photos, edge finding with draggable corners, straighten, rotate, colour modes, page order, delete, scan again, one PDF |
| Order detail | Countdown, QR and username for pickup, progress, receipt PDF, rating, cancel, report a problem, reassign or refund |
| Wallet | Activate, account number, copy, demo transfer, activity |
| Notifications, support | List, case creation and replies |
| Account, settings, help | Username, matric number, appearance, notification choices, demo controls |

**Demo controls:** shops respond by themselves (accept after about 12 seconds, ready after about 45). Turn this off in Settings to try timeouts and rejections. Order detail also has buttons that act as the shop.

## 7. Shop portal pages

| Page | What it does |
|---|---|
| Overview | Today's numbers, live order tabs, weekly charts, "Simulate new order" |
| New orders | Accept with countdown, or reject with a reason |
| Printing queue | Start printing, mark ready, delayed count |
| Pickup | Verify by username, order number or pickup code, then confirm handover |
| All orders, history, order detail | Search, filters, document specs, timeline |
| Services and pricing | Add, edit, hide, student preview |
| Wallet and payouts | Available, pending, bank account, withdrawals |
| Analytics | Sales, orders, acceptance, services, busy hours |
| Profile, availability | Shop details, accepting/paused/closed, weekly and holiday hours |
| Staff and roles | Invite, change role, remove. Each role sees only its pages |
| Support, notifications, settings, help | Includes appearance |
| Registration | Name and email, code, shop details, then pending approval (with a demo approve button) |

## 8. Admin pages

Dashboard, print shops and shop detail, verification queue, orders and order detail (cancel, refund), students and student detail (suspend), campus representatives, support and disputes (assign, priority, internal notes), announcements, sponsored content, payments (transactions, refunds, withdrawals, reconciliation), platform fees (versioned, with effective date), analytics, team and roles, audit log, settings (maintenance mode, banner, limits, appearance), notifications.

## 9. Coverage

### PRD gaps in the mockups that are now filled
Acceptance countdown and timeout, reject then reassign or refund, username and QR pickup check, staff roles, shop wallet and withdrawals, support and disputes, sponsored items, notification settings, per-document platform fee, page range and orientation, receipts, fee versioning, admin audit trail, installable shop web app.

### Found in the mockups but not in the PRD, and included
Price comparison, directions, home activity numbers, campus representatives, delayed-order count, holiday hours, busiest hours, announcements, maintenance mode, minimum app version, global admin search.

### Left out on purpose
| Item | Why |
|---|---|
| Campus selection and campus management | One school |
| Pay on pickup | The PRD is prepaid |
| Google sign-in, passwords, MFA screens | Replaced by email codes. Consider a second factor for admins with the backend |
| Shop dashboard inside the student app | The web portal replaces it |

### Not fully done
- **Illustrations:** screens use icon placeholders. Lottie support is wired in both apps; the animation files still need to be chosen and added to `components/animations.ts`.
- **Admin settings** are saved, but only the banner, maintenance mode, upload limit, retention note and acceptance time change behaviour. Force update and minimum version are display only.
- **Notifications** appear live inside the open app or portal (a banner and an unread count). There are no push, email or SMS messages. On the student app only the "Order updates" switch changes anything.
- **Page counts** are typed by the student. The real count must come from the server.
- **Document preview** in the shop portal is a sample drawing; no file leaves the phone.

### PRD and mockup items not built yet
Checked against the PRD and the mockup notes on 30 November.

| Area | Missing |
|---|---|
| Student | Word and PowerPoint preview (PDF and images work), upload progress and retry, offline notice, written review, activity charts on home |
| Orders | Quality check step, pickup reminder, scheduled orders and shop recommendations (both PRD "P1") |
| Support | Photo or file evidence, reopen or appeal, reprint and partial refund outcomes |
| Shop portal | Logo and photo upload, real document preview, capacity setting, custom date range, completion time and repeat customer figures |
| Admin | Edit or flag a shop, custom date ranges, scheduled announcements, retention and support response reports, expense and budget records |
| Needs the backend | Real sign-in, payments, file storage, page counting, push, reconciliation with a provider, technical monitoring |

## 10. The wallet idea (Squad virtual accounts)

**My view: good idea, as an option, not the only way to pay.**

For:
- Students transfer from any bank app, which suits Nigeria well.
- Refunds can land back instantly.
- Small payments avoid a card checkout each time.

Check before building:
- Squad's documentation requires a **BVN** for individual customer accounts, validated against name, date of birth and phone. Many students will hesitate or fail that check.
- The documentation also ties virtual account creation to a **GTBank settlement account**.
- A balance that students can hold is **stored value**. In Nigeria this is regulated by the CBN. Ask Squad and a lawyer whether their product covers it or whether you need your own licence. The PRD also says not to assume the platform may hold funds.
- Shop payouts and the platform fee need an agreed settlement flow.

Suggested order: launch with direct payment per order, add the wallet once Squad confirms the rules in writing. The wallet screens are already built, so the demo can show the idea now. The BVN box in the demo accepts any 11 digits and saves nothing.

Sources: [Squad virtual account API](https://docs.squadco.com/Virtual-accounts/api-specifications/), [Squad GitBook reference](https://squadinc.gitbook.io/virtual-accounts/reference/api-specifications). I have not spoken to Squad.

## 11. Limits of this demo

- **Devices do not share data.** A phone order does not appear in the web portal. Each app has its own sample data.
- Shop and admin on the same browser **do** share data, so an admin approval shows up for the shop.
- Data lives in browser storage or phone storage. Clearing it resets the demo.
- Nothing here is secure. Anyone with the link can sign in as any role.
- Do not enter real bank details or a real BVN.

## 12. What was tested

| Check | Result |
|---|---|
| Shared logic script: fees, wallet, timeout, reassign, refund, auto shop, pickup match, withdrawal, sign out and in, approval, closed shop, acceptance hours, active shops, page ranges | Passed |
| Web type check and production build | Passed |
| Web in a browser: sign in, accept → print → ready → verify → collected | Passed |
| Admin pages and detail pages opened | Passed, no console errors seen |
| Shop pages at phone width | One overflow found on Pickup, fixed and checked again |
| Dark and light themes | Spot checked |
| Mobile type check, `expo-doctor` (20/20), iOS and Android bundles | Passed |
| Mobile screens in a browser preview after the 30 November redesign | Main flow checked in dark theme |
| Student web build: onboarding, sign in, upload with a sample file, pay, refund, receipt, theme, phone and desktop widths | Passed in a browser. Choosing a real file, the print dialog and iPhone Safari not checked |
| **Mobile app on a real phone or simulator** | **Not confirmed here** |

## 13. Still to do

1. Scan the app on both phones and report anything that looks or behaves wrong.
2. Sign in to Vercel and deploy the web app.
3. Choose Lottie animations.
4. Confirm: fee from the 4th document, wallet approach, support email, phone and website in `shared/data.ts` (they are placeholders).
5. Decide whether the code goes to a GitHub repository under the `workboxe` account.
6. Then backend: database schema, row level security, Edge Functions, payments. One thing to plan early: counting pages in Word and PowerPoint files probably needs a service outside Edge Functions.

## 14. Notes on this Mac

- It cannot build SDK 58 iOS apps locally (needs a newer macOS than this model supports). Expo Go works. A custom iPhone build later needs Expo's cloud builds and a paid Apple developer account.
- Disk space is low, about 6 GB free.
- Unused template images remain in `mobile/assets/images`; they can be deleted by hand.

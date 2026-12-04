# Student app: clone of the reference app

Reference: https://cocky-page-pal-print.base44.app (captured 1 December 2026, signed in by the owner).
Where this differs from earlier documents, this wins for the student mobile app. The web portals are unchanged.

## Look

- Font: Plus Jakarta Sans 400 to 800. Icons: Lucide. Light theme only.
- background #F8FAFC, foreground #0F1729, primary #2463EB, border #E1E7EF, muted text #65758B,
  destructive #DC2828. Greys, emerald, amber, orange, rose, teal, violet, indigo are Tailwind defaults.
- Column max width 480 on a #EEF2F8 backdrop. Cards rounded 16, hero cards 26, small buttons 12, chips full.
- Bottom bar: Home, Orders, raised Scan button, Wallet, Profile. Hidden on /scan, /print and /onboarding.
- No "Edit with Base44" badge.

## Routes

Auth: login, register (with 6 digit code step), forgot-password, reset-password, mfa.
Intro: onboarding (3 slides), shown after sign in until finished or skipped.
App: / , orders, orders/[id], wallet, wallet/[id], profile, notifications, settings, support, legal,
shops, shops/[id], opportunities, opportunities/[id], documents, documents/[id], scan, scan/review,
print/documents, print/shops, print/configure, print/review, print/payment, print/result, shop-console.

## Rules

- Flow: documents, shop, configure, review, pay. A draft keeps documents, shop, config, instructions.
  Picking a shop clears the config.
- Defaults: black and white, 1 copy, single sided, A4, portrait, all pages, no finishing.
- Price: pages in range (all pages when blank or invalid) x copies x per page price; binding, lamination
  and stapling per copy; platform fee is fixed per uploaded document (100 for the first, 50 for each one after), never a percentage. Copies 1 to 200. Instructions 500 characters.
- Shop open: Lagos time within open and close on its open days.
- Wallet: new students get a 2,500 welcome credit. Available = balance minus reserved. Paying reserves.
  Acceptance turns the reservation into a payment. Cancel (only while queued or awaiting) and decline release it.
  Top ups are "Coming soon".
- Statuses: queued, awaiting_acceptance, accepted, printing, finishing, ready, completed, rejected,
  cancelled, refunded. Acceptance never runs after 6:00 PM; outside hours an order is queued without expiring.
- Pickup code appears from acceptance. Shop console actions: accept, printing, finishing, ready, complete, decline.
- Shop console shows in Profile only for shop owners and admins.
- Notifications are marked read 2.5 seconds after opening the list.

## Frontend only choices (not in the reference, needed without a server)

- Any email and password sign in. The Google button signs in the demo student. Any 6 digit code verifies.
- Data persists on the device. Signing in with the demo shop email opens the console for all orders on the device.
- Em dashes in the reference copy are replaced with ordinary punctuation, per the standing writing rule.

## Re-reading the reference

Screen source was read from the public asset chunks (route names such as `print.configure`, `orders._orderId`,
`scan.review`, `_authed`, `pricing`, `orderStatus`, `walletMeta`, `shopHours`, `scanStore`).

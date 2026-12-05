# Novella Kenya — Integration Handoff (Frontend Demo ↔ Firebase Spark Backend)

This document maps the **independent Frontend Demo** (`/` + `/src`) to the **independent Firebase Backend Demo** (`/firebase-backend`) for a future integration phase. **Neither demo is wired to the other today.**

---

## 1. Workflow & Collection Mapping

| Frontend Demo Workflow | Local Demo Source (`src/lib/demoRepository.ts` & pages) | Target Firebase Auth / Firestore Path | Security & State Rules |
| :--- | :--- | :--- | :--- |
| Product browsing, search, 8 categories, details | `state.products` (22 demo items across 8 Kenyan departments) | `GET /products/{productId}` (active only) | Public `get`/`list` (`active == true`); Staff-only writes |
| Product reviews | `product.reviews[]` | `/products/{productId}/reviews/{reviewId}` | Public `read`; signed-in customer `create` (`customerId == uid`) |
| Campaigns, delivery zones & store settings | `state.campaigns`, `state.deliveryZones`, `state.settings` | `/campaigns/{campaignId}`, `/deliveryZones/{zoneId}`, `/storeSettings/public` | Public `read` active items; Staff-only writes |
| Promo coupon check | `validateCouponCode()` (`FESTIVE10`, `NOVELLA500`, `WELCOME15`) | `GET /coupons/{CODE}` | Signed-in single-doc `get` if `active == true`; `list` & writes Staff-only |
| Customer sign-in / guest session | `state.accounts`, `activeCustomerId` | Firebase Auth (Email/Password + `signInAnonymously()` for guests) | Guest session obtains `auth.uid` without exposing PII to other guests |
| Customer profile & addresses | `account.addresses[]` | `/customers/{uid}`, `/customers/{uid}/addresses/{addressId}` | Owner `read`/`write` only (`isOwner(uid)`) |
| Dedicated `/wishlist` & account saved items | `account.wishlistProductIds` / `guestWishlistIds` | `/customers/{uid}/wishlist/{productId}` | Owner `read`/`write`; validates product exists |
| Checkout & order creation | `placeDemoOrder()` | `CREATE /orders/{orderId}` | Forced `status: 'placed'`, `paymentStatus: 'pending_verification' \| 'awaiting_delivery'` |
| Order tracking & cancellation | `TrackOrderPage`, `cancelDemoOrder()` | `GET/LIST /orders` (`customerId == uid`), `UPDATE` (`status: 'cancelled'`) | Owner can cancel only while `status == 'placed'` |
| Returns | `createReturnRequest()` | `/returns/{returnId}` | Customer `create` verified via `get(/orders/{orderId})` (`status == 'delivered'`); Staff updates status |
| Support tickets | `createSupportTicket()` | `/supportTickets/{ticketId}` | Customer `create` (`status: 'open'`); Staff updates `status` & `staffReply` |
| Dedicated `/staff/*` operations portal | `/staff/overview`, `products`, `inventory`, `orders`, `service`, `customers`, `payments`, `marketing`, `delivery`, `reports`, `settings` | Authenticated user present in `/staffUsers/{uid}` (`active == true`) | Client writes to `/staffUsers` strictly forbidden (`if false`) |

---

## 2. Order & Payment State Machines

- **Order Fulfillment (`status`)**:
  - `placed` → `confirmed` → `packed` → `dispatched` → `delivered`
  - Cancellation: `placed` → `cancelled` (by customer or staff); `confirmed`/`packed` → `cancelled` (staff)
- **Payment Verification (`paymentStatus`)**:
  - Manual M-Pesa checkout starts at `pending_verification` → Staff verifies Paybill code → `paid` or `verification_failed`
  - Cash on Delivery starts at `awaiting_delivery` → Staff marks collected on delivery → `paid`
  - Refunds (demo/manual): `paid` → `refunded`

---

## 3. Decisions Required Before Production Integration

1. **Authoritative Pricing & Stock Decrement**: Decide whether to upgrade to Firebase Blaze (Cloud Functions) or add a small Node API so order totals, coupon math, and atomic stock decrements are computed server-side rather than trusted from the client.
2. **M-Pesa Integration Strategy**: Decide between keeping manual Paybill verification (Spark-compatible) vs. integrating Safaricom Daraja STK Push callbacks (requires a public HTTPS webhook endpoint).
3. **Guest Order Tracking Across Devices**: Anonymous Auth binds guest orders to one browser session. Decide whether cross-device guest lookup (Order Number + email/phone) will be handled via a server endpoint/Cloud Function (since unauthenticated `list` queries on `/orders` must stay blocked to protect PII).
4. **Transactional Notifications & Newsletter**: Select an email/SMS provider (e.g., Resend/Postmark + Africa's Talking for Kenya SMS) and persist newsletter signups (`state.newsletterSubscriptions`) server-side before production launch.
5. **Initial Staff Onboarding**: Provision the first `/staffUsers/{uid}` record via Firebase Console or a secure admin CLI script before deploying the `/staff/*` portal.

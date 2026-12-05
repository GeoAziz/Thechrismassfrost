# Novella Kenya — Firebase Spark Backend Demo

Independent Firebase Authentication + Firestore backend demo for **Novella** (Kenya, KES), designed for the **Firebase Spark (free) plan** with **no Cloud Functions** and **no separate server API**.

> **Isolation Notice**: This directory is completely independent of the frontend demo (`/`). There are no shared runtime imports, no live Firebase keys committed, and no wiring between the frontend and this backend.

---

## Prerequisites

- **Node.js 20+**
- **Firebase CLI** (`firebase --version`, v13+)
- **Java JDK 11+** (required by the local Firestore Emulator; Auth Emulator runs on Node, Firestore Emulator requires Java)

---

## Exact Commands

Install backend dependencies inside `/firebase-backend`:

```bash
cd firebase-backend
npm install
```

### 1. Run Offline Contract & Rules Lint (no Java required)

```bash
npm run typecheck
npm run lint:rules
npm run test:offline
```

### 2. Run Automated Security-Rule Tests with Firebase Emulator Suite (requires Java 11+)

```bash
npm run test:rules
```

### 3. Start Local Emulators & Seed Demo Data (requires Java 11+)

Terminal 1:
```bash
npm run emulators:start
```

Terminal 2:
```bash
npm run seed:emulator
```

Emulator UI will be available at `http://127.0.0.1:4000`, Auth Emulator at `127.0.0.1:9099`, and Firestore Emulator at `127.0.0.1:8080`.

---

## Data Coverage (`firestore.rules` & `firebase-blueprint.json`)

- `/staffUsers/{uid}` — Staff RBAC roster (readable by owner/staff, **never client-writable**)
- `/products/{productId}` & `/products/{productId}/reviews/{reviewId}` — Public active catalog reads, staff-only catalog writes, customer-owned reviews
- `/customers/{uid}`, `/customers/{uid}/addresses/{addressId}`, `/customers/{uid}/wishlist/{productId}` — Strict owner-only PII & wishlist isolation
- `/orders/{orderId}` — Customer-owned (and Anonymous-Auth guest-owned) orders; customer creation forced to `status: 'placed'` and `paymentStatus: 'pending_verification' | 'awaiting_delivery'` (never `'paid'`); customer self-cancellation allowed only while `status == 'placed'`
- `/returns/{returnId}` — Customer return requests verified against an owned `delivered` order; staff-only approval/refund transitions
- `/supportTickets/{ticketId}` — Customer-created inquiries; staff-only status & reply updates
- `/coupons/{couponId}` — Single-doc lookup for active codes; `list` and writes restricted to staff
- `/campaigns/{campaignId}` & `/storeSettings/{settingId}` — Public active reads; staff-only writes

---

## Provisioning an Initial Staff Account Securely

Users **cannot** grant themselves staff privileges because `firestore.rules` sets `allow create, update, delete: if false;` on `/staffUsers/{uid}`.

1. **In the Local Emulator Suite**:
   `seed/seed.ts` creates the Auth user (`staff.demo@novella.example`) and writes `/staffUsers/staff-demo-01` using the Emulator REST admin bypass (`Authorization: Bearer owner`), which bypasses client security rules only inside the local emulator.
2. **In a Real Firebase Spark Project**:
   - Create the staff user in **Firebase Console → Authentication → Users** (email/password) and copy their `UID`.
   - Manually create `/staffUsers/{UID}` in **Firebase Console → Firestore Database** with `{ uid, email, role: "admin", active: true, provisionedAt: <timestamp> }`.
   - Alternatively, run a one-time local admin bootstrap script using a temporary service-account key (never committed to git).

---

## Spark Plan & BaaS Limitations (Explicit)

Because this demo stays strictly on the **Firebase Spark plan without Cloud Functions or a custom backend server**:

1. **No Automated M-Pesa Daraja / STK Push Callbacks**: Safaricom M-Pesa webhooks require a trusted server endpoint. Orders using M-Pesa remain `pending_verification` until a staff member manually verifies the Paybill code and updates `paymentStatus` to `'paid'`.
2. **No Server-Authoritative Pricing or Stock Decrement**: Without Cloud Functions or a trusted server, client-submitted order `totalKes` and stock updates cannot be cryptographically guaranteed against tampering. Before production launch, move order total calculation, coupon validation, and atomic inventory decrements to a server endpoint or Cloud Function.
3. **No Server-Side Transactional Email**: Confirmation emails, password-reset customization, and support reply notifications require an external mail relay / server trigger.
4. **Guest Order Tracking on Spark**: Unauthenticated `list` queries on `/orders` are blocked to prevent PII scraping. Guest checkout on Spark should sign the browser into **Firebase Anonymous Auth** (`signInAnonymously()`) so each guest session holds a real `request.auth.uid` scoped strictly to their own orders.

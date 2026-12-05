# TheChrismassFrost Kenya — Independent Frontend & Firebase Backend Demos

This workspace contains **two completely independent demos** for **TheChrismassFrost**, a single-retailer online shop for Kenya priced in **KES**:

1. **Frontend Demo (`/`, `/src`)** — React + Vite + Tailwind CSS multi-page storefront (`/`, `/shop`, `/product/:slug`, `/wishlist`, `/cart`, `/checkout`, `/track/:orderNumber?`, `/account`, `/support`) and dedicated `/staff/*` operations portal (`overview`, `products`, `inventory`, `orders`, `service`, `customers`, `payments`, `marketing`, `delivery`, `reports`, `settings`), backed solely by isolated local placeholder data and `localStorage` (`novella_kenya_demo_v2`). Zero Firebase SDK calls, zero backend credentials.
2. **Firebase Backend Demo (`/firebase-backend`)** — Independent Firebase Auth + Firestore Spark-plan backend package using `firestore.rules`, `firebase-blueprint.json`, Firebase Emulator Suite seed scripts, and automated security-rule tests.
3. **Integration Handoff (`/docs/integration-handoff.md`)** — Maps frontend workflows to the Firebase data model, state machines, and pre-integration decisions without wiring them together.

The root frontend (`/src`) is the canonical storefront. `/novella-app` is a standalone compatibility snapshot; keep its matching customer-facing components aligned with the root rather than developing a separate homepage experience there. The two packages currently have some intentional implementation differences, so do not overwrite the entire snapshot when syncing changes.

---

## Run & Test: Frontend Demo

From the repository root:

```bash
npm install
npm run dev      # Starts Vite storefront demo on port 3000
npm run test     # Runs frontend repository unit tests
npm run lint     # TypeScript check
npm run build    # Production Vite bundle
```

---

## Run & Test: Firebase Backend Demo

From `/firebase-backend` (requires **Java 11+** for the local Firestore Emulator):

```bash
cd firebase-backend
npm install
npm run typecheck     # Type-checks seed & test scripts
npm run lint:rules    # Lints firestore.rules with @firebase/eslint-plugin-security-rules
npm run test:offline  # Verifies rules/blueprint/seed invariants without Java
npm run test:rules    # Runs full security-rule test suite against Auth & Firestore Emulators
```

See `/firebase-backend/README.md` for emulator startup, seeding, initial staff provisioning, and Spark-plan limitations.

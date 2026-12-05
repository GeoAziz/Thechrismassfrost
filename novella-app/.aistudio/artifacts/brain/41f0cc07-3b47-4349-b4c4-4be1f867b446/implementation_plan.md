# Novella POC Alignment & Multi-Page Storefront Plan

Align the Novella Kenya multi-page React storefront, separate `/staff` operations portal, and independent Firebase backend demo with the structure, aesthetic, catalog depth, and workflows of the Novella POC—while explicitly skipping POC errors (auto-paid orders, broken external image URLs, marketplace/app-store claims, and native browser dialogs) and preserving the confirmed multi-page URL architecture.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> Recommended alignment defaults below (since interactive question submission encountered a platform interruption, you may approve as-is or request revisions on any choice):
> - **Recommended Choice 1 (Theme & 7-Section Home Page)**: Adopt the POC's crisp white/cream/gold aesthetic (`#FFFFFF`, `#F5F2EB`, `#24221F`, `#B18B58`) and all 7 Home Page sections (Hero Showcase, 8 Category Circles, 3-Card Promo Strip, 5-Column Trending Grid, 4-Column Benefits Strip, 5-Column Recommended Grid, Newsletter + Dark Footer) while keeping `Plus Jakarta Sans` + `JetBrains Mono` typography and clean multi-page URLs.
> - **Recommended Choice 2 (Expanded Catalog, Coupons & Zones)**: Adopt the POC's 8 retail categories, 22 products (`P001`–`P022` with compare-at prices, brands, and ratings), coupons (`FESTIVE10`, `NOVELLA500`, `WELCOME15`), and 6 Kenyan delivery zones, replacing broken/external Unsplash image URLs with verified local photography and bespoke inline SVG/CSS product artwork.
> - **Recommended Choice 3 (Expanded `/staff` Portal + Preserved Service Queues)**: Expand the separate `/staff` layout to match the POC's dark-sidebar admin aesthetic and 10 operational views (Overview chart, Products CRUD, Inventory adjustments, Orders, Customers, Payments ledger, Promotions, Delivery zones, Reports, Settings) alongside the existing Returns & Support ticket queue and manual M-Pesa verification controls.
> - **Recommended Choice 4 (Backend Demo Alignment)**: Synchronize the independent Firebase backend schema, Firestore security rules, seed data, and rule/contract tests with the expanded 8 categories and delivery-zone data model while keeping frontend and backend strictly decoupled.
> - **Explicitly Skipped POC Errors**: Do not auto-mark M-Pesa orders as paid at checkout, do not use `images.unsplash.com` or the broken `photo- backpack` reference, omit single-retailer-contradicting `"Sell on Novella"` / `"Marketplace"` / `"Download Our App"` claims, and avoid `window.confirm` / `window.prompt` dialogs.

---

### 1. Overview & Core Concept

- **What It Does**: Brings the multi-page Novella storefront into close structural and visual parity with the POC—expanding from a small 8-item boutique preview into a complete 8-category, 22-item Kenyan online store (KES pricing, 6 configurable delivery zones, promo codes, dedicated Wishlist page, search, deals/new-arrivals/best-sellers views, and full `/staff` back-office tooling)—without sacrificing real multi-page routing or honest demo-payment safeguards.
- **Target Audience / Persona**:
  - **Kenyan Retail Shoppers**: Browse across 8 everyday categories (`Electronics`, `Fashion`, `Home & Living`, `Beauty`, `Baby & Kids`, `Sports`, `Books`, `Groceries`), filter by deal/price/stock, checkout as guest or demo account using Manual M-Pesa or Cash on Delivery, and track/cancel/return orders.
  - **Store Staff / Operators**: Operate inside the isolated `/staff` workspace to review analytics, manage catalog & stock, verify M-Pesa references before fulfillment, configure Kenyan delivery zones, run promotions, and resolve returns and support tickets.
- **Key Value**: Resolves every layout, catalog, and workflow drift against the POC starting from the Home page, while filtering out the POC's security/domain mistakes.

---

### 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Aligned Storefront Chrome & Navigation**:
     - Slim single-retailer announcement bar (Free shipping over KES 5,000 · Easy 30-day returns · Quick links to Track Order & Help Center—omitting `"Sell on Novella"`).
     - Main header row with the `NOVELLA` shield emblem wordmark, live catalog search form (routes to `/shop?q=...`), and crisp `Account`, `Wishlist`, and `Cart` (live badge count) links—preserving dedicated `/wishlist`, `/account`, and `/cart` routes.
     - Secondary category & discovery bar (`All Categories`, `New Arrivals`, `Top Deals`, `Best Sellers`, plus direct category shortcuts into `/shop`).
     - 5-column dark `#1F1E1C` footer covering `Novella` disclaimer, `Shop`, `Customer Service`, `Store Policies`, and a discreet `Staff Operations Portal (/staff)` entry (omitting fake `"Marketplace"` and app-store buttons).
  2. **Aligned 7-Section Home Page (`/`)**:
     - *Hero Banner*: `"Quality. Style. Everyday."` kicker, `"Everything You Love, All in One Place."` display headline with `#A77E5C` gold-brown accent, `"Shop Now →"` CTA, and 3 trust markers (`Secure Payments`, `Premium Quality`, `Fast Delivery`) layered cleanly over local lifestyle studio imagery.
     - *Shop by Category*: 8 circular category tiles routing directly to `/shop?category=...`.
     - *3-Card Promo Grid*: `Deal of the Day (Up to 60% Off)` → `/shop?view=deals`, `New Arrivals (Fresh Finds)` → `/shop?view=new`, and dark `Member Exclusive (Extra 10% Off · FESTIVE10)` card.
     - *Trending Now*: 5-column desktop (3-column tablet, 2-column mobile) product grid with wishlist hearts, category label, star rating + review count, current KES price + strikethrough compare-at price, and quick-add `＋` button.
     - *4-Column Benefits Strip*: `Free Shipping (KES 5,000+)`, `Easy Returns (30-day policy)`, `Secure Payments`, `Support Desk`.
     - *Recommended for You*: Second 5-column curated product row linking to full recommendations.
     - *Stay in the Loop Newsletter*: Email capture bar stored in local demo state (`newsletterSubscriptions`) with inline duplicate/success feedback.
  3. **Catalog, Wishlist, Product Detail & Honest Checkout (`/shop`, `/wishlist`, `/product/:slug`, `/cart`, `/checkout`)**:
     - `/shop` adds `All Products`, `New Arrivals`, `Top Deals`, and `Best Sellers` views, sidebar category checkboxes, min/max KES price filters, in-stock toggle, and sorting (`Featured`, `Newest`, `Price: Low to High`, `Price: High to Low`, `Top Rated`).
     - `/wishlist` provides the POC's dedicated saved-items page with empty state and one-click add-to-cart/remove.
     - `/product/:slug` keeps dedicated page URL routing with gallery thumbnails, variant chips, stock indicator, quantity stepper, Add to Cart, Wishlist toggle, Description/Specifications/Reviews tabs, and `"You may also like"` related items.
     - `/cart` and `/checkout` apply active POC coupons (`FESTIVE10`, `NOVELLA500`, `WELCOME15`), select from the 6 Kenyan delivery zones (automatic free delivery ≥ KES 5,000), and record Manual M-Pesa (`pending_verification`) or Cash on Delivery (`awaiting_delivery`)—never marking payments `paid` on submit.
  4. **Expanded Staff Portal (`/staff/*`)**:
     - Dark `#22211F` sidebar shell with `NOVELLA` shield mark, mobile slide-out drawer, `"View Storefront"` link, and safe two-step inline `"Reset Demo Data"` control (no `window.confirm()`).
     - Full 11-route workspace: `Overview` (KPI cards + 6-month bar chart + low-stock alerts + recent orders), `Products` (full add/edit/archive), `Inventory` (`-1`, `+1`, and inline numeric stock editor replacing `window.prompt()`), `Orders` (status filter + stage advancement + manual M-Pesa/COD verification), `Service Queue` (Returns & Support tickets), `Customers` (directory + lifetime spend), `Payments` (demo ledger), `Promotions` (coupons + campaigns), `Delivery` (6-zone CRUD & toggles), `Reports` (revenue by category bar breakdown), and `Settings`.

- **Visual Identity & Theme**:
  - *Color Tokens*: Pure white canvas (`#FFFFFF`), warm cream (`#F5F2EB`, `#EEE9DF`), soft structural hairline (`#E9E6DF`), deep charcoal ink (`#24221F`), muted stone (`#77736D`), warm gold accent (`#B18B58` / `#A77E5C`), sage olive (`#526B55`), and crimson (`#B94B42`).
  - *Typography*: `Plus Jakarta Sans` across headings and body with `JetBrains Mono` (`tabular-nums`) for KES pricing, SKUs, order references, and payment codes.
  - *Imagery*: Verified local studio photos in `/src/assets/images/` paired with custom, category-specific inline SVG/CSS product illustrations so every product across all 22 SKUs renders crisply offline without external Unsplash dependencies or broken URLs.

- **Interactive Feedback & Motion**:
  - Top-right toast stack (`2.8s` auto-dismiss, success/error states), smooth hover lift (`translateY(-2px)`) and image zoom on product cards, inline validation messages, and accessible contrast/focus rings (`>= 40px` touch targets on controls).

---

### 3. Key Product Decisions & Trade-Offs

- **Decision 1: Harmonize POC Aesthetic & 7-Section Home with Multi-Page Routing**
  - *Chosen Approach*: Keep browser URL routes (`/`, `/shop`, `/wishlist`, `/product/:slug`, `/cart`, `/checkout`, `/track`, `/account`, `/support`, `/staff/*`) while adopting the POC's exact Home sections, visual palette, header search, and 10+ admin tools.
  - *Why*: Eliminates visual and functional drift from the POC without regressing back into a cramped single-page modal/drawer layout.
  - *Alternatives Considered*: Reverting to overlay modals for cart/checkout/admin—rejected to preserve native browser navigation and earlier user direction.

- **Decision 2: Strict Guardrails Against POC Bugs**
  - *Chosen Approach*: Reject POC's immediate `'Paid'` status on M-Pesa checkout, `'Card (demo)'` payment option, `images.unsplash.com` external links, broken `'photo- backpack'` slug, marketplace claims (`"Sell on Novella"`), and `window.confirm()` / `window.prompt()` calls.
  - *Why*: Ensures strict compliance with payment-verification honesty, zero-broken-image reliability, single-retailer scope, and iframe/accessibility rules.

- **Decision 3: Decoupled Backend Schema Parity**
  - *Chosen Approach*: Expand the independent Firebase backend blueprint, security rules (`isValidProduct` categories + optional `oldPriceKes`/`brand`/`rating` fields if included, `deliveryZones` collection), and seed data to mirror the 8 POC categories and 6 Kenyan delivery zones while keeping frontend and backend completely disconnected.
  - *Why*: Ensures both demos tell a consistent product story and remain accurate inputs for the integration handoff doc.

---

### 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Architecture & Component Diagram**:

```text
┌────────────────────────────────────────────────────────────────────────────┐
│                   Isolated Local Demo Store (localStorage)                 │
│  22 Products (8 Categories) · Coupons · 6 Delivery Zones · Orders/Service  │
│  Demo Customers · Wishlists · Newsletter Subscriptions · Store Settings    │
└─────────────────────────────────────┬──────────────────────────────────────┘
                                      │
          ┌───────────────────────────┴───────────────────────────┐
          ▼                                                       ▼
┌──────────────────────────────────────────┐  ┌──────────────────────────────┐
│     Customer Multi-Page Storefront       │  │   Separate /staff Portal     │
│  [Announcement + Search Header + Nav]    │  │  [Dark Sidebar + Top Header] │
├──────────────────────────────────────────┤  ├──────────────────────────────┤
│  /              7-Section POC Home       │  │  /staff/overview   KPI+Chart │
│  /shop          Catalog/Deals/New/Best   │  │  /staff/products   CRUD/Img  │
│  /product/:slug Dedicated PDP + Tabs     │  │  /staff/inventory  Stock +/- │
│  /wishlist      Saved Products Page      │  │  /staff/orders     Pay+Stage │
│  /cart          Bag + Coupon + Estimate  │  │  /staff/service    Ret+Tkts  │
│  /checkout      Steps + Zone + M-Pesa/COD│  │  /staff/customers  Directory │
│  /track         Lookup + Cancel/Return   │  │  /staff/payments   Ledger    │
│  /account       Demo Profile + Addresses │  │  /staff/promotions Coup+Camp │
│  /support       Help + Demo Tickets      │  │  /staff/delivery   6 Zones   │
└──────────────────────────────────────────┘  │  /staff/reports    Category  │
                                              │  /staff/settings   Config    │
                                              └──────────────────────────────┘
          │  (No runtime connection — documented in handoff guide)
          ▼
┌────────────────────────────────────────────────────────────────────────────┐
│          Independent Firebase Backend Demo (Auth + Firestore Only)         │
│  Aligned Blueprint (8 Categories, Zones) · Hardened Rules · Emulator Tests │
└────────────────────────────────────────────────────────────────────────────┘
```

- **Data Model & State**:
  - `Product`: adds `brand`, `oldPriceKes` (optional compare-at price), `rating`, `reviewCount`, `createdAt`, and category union matching the 8 POC categories (`Electronics`, `Fashion`, `Home & Living`, `Beauty`, `Baby & Kids`, `Sports`, `Books`, `Groceries`).
  - `DeliveryZone`: configurable array (`Nairobi CBD`, `Nairobi suburbs`, `Kiambu`, `Mombasa`, `Other counties`, `Pickup`) with KES fee, ETA string, and `active` toggle used in `/cart`, `/checkout`, and `/staff/delivery`.
  - `NewsletterSubscriptions`: stored email array triggered by the Home page newsletter form with duplicate detection.
  - `Order` & `Payment`: preserves honest `pending_verification` (M-Pesa manual reference) and `awaiting_delivery` (COD) states until staff manually verifies payment inside `/staff/orders`, plus optional `mpesaSubmittedCode` / demo reference.

- **Interactive Component & State Mapping**:
  - **Header & Search**: Submitting search updates URL query `/shop?q=...`; Wishlist icon routes to `/wishlist`; Cart icon displays real-time quantity sum and routes to `/cart`; category bar routes to `/shop?view=...` or `/shop?category=...`.
  - **Home Grids & Promos**: Category tiles, promo cards, and `"View all"` links navigate directly to matching filtered `/shop` views; product cards support instant `+` cart addition (with stock validation toast) and wishlist heart toggle.
  - **Staff Workspace**: Stock `-1`/`+1`/inline `Set` inputs mutate `variants[0].stock` directly; zone editor and coupon/campaign editors immediately reflect on customer `/cart` and `/checkout` totals; Overview and Reports calculate metrics dynamically from non-cancelled vs. verified-paid orders.
  - **Backend Demo**: `firebase-blueprint.json`, `firestore.rules`, `seed-data.json`, `seed.ts`, and contract/rules tests stay aligned with the 8 categories and delivery-zone records, verified via `typecheck`, `lint:rules`, and `test:offline`.

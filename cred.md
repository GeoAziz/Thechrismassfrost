# ChristnmassFrost — Development & Operations Credentials

> **Security Notice:** These credentials are for **development and testing only**. Do not use them in production.

---

## 1. Staff Operations Portal (`/staff/login`)

| Role | Email | Password | Access |
|---|---|---|---|
| **Admin / Operations Lead** | `staff@thechrismassfrost.example` | `StaffDemo2026!` | Full `/staff/*` portal (`overview`, `products`, `inventory`, `orders`, `service`, `customers`, `payments`, `marketing`, `delivery`, `reports`, `settings`) |

---

## 2. Customer Accounts (`/account`)

| Name | Email | Password | Data Included |
|---|---|---|---|
| **Amara Ochieng** | `amara@thechrismassfrost.example` | `novella-demo` | Saved Kenyan addresses, wishlist items, and sample order history |
| **New Customer** | Register via `/account` | *(user-chosen, min 6 chars)* | Stored in `server/data/store.json` with `scrypt` password hashing |

---

## 3. Infrastructure & Payment Environment (`.env`)

- **Firebase Project:** `chrismasfrost` (Spark Plan)
- **Service Account:** `serviceAccountkey.json.json` (excluded from Git via `.gitignore`)
- **Stripe (Test Mode):** Configured in `.env` (`STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`)
- **PayPal (Sandbox):** Configured in `.env` (`PAYPAL_CLIENT_ID`, `PAYPAL_SECRET_KEY`)

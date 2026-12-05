# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite for the frontend. The backend demo uses Firebase Authentication and Firestore on the Spark plan. The frontend and backend demos must remain separate and must not be wired together yet. Hosting is undecided.

## Users

- Shoppers in Kenya, initially a broad retail audience; a narrower primary customer is undecided.
- Store staff who manage the catalog, inventory, orders, customer requests, and store operations.

## Product Purpose

TheChrismassFrost is being planned as a single-retailer online shop for customers in Kenya, with a staff-facing area to operate the store. The intended launch market is Kenya and prices are in KES.

## Positioning

The product's distinctive customer promise or reason to choose TheChrismassFrost over other Kenyan retailers is undecided.

## Operating Context

Shoppers should be able to browse and buy without an account, or create an email/password account to use account features. Staff need to manage products and fulfill orders.

## Capabilities and Constraints

- The target scope includes the customer storefront, catalog search and filters, cart and checkout, guest and signed-in shopping, customer profiles and addresses, wishlists, order tracking and management, returns and refunds, support, newsletter signup, coupons and campaigns, inventory, and staff operations and reporting.
- The launch market is Kenya, with KES pricing and Kenyan delivery details.
- Launch should stay on Firebase Spark. Cash on delivery and/or manually verified M-Pesa are acceptable starting payment paths; automated M-Pesa is deferred until a trusted backend is available.
- Customer checkout supports guests and email/password accounts.
- The frontend demo and Firebase backend demo are separate deliverables; no frontend-to-backend integration is in scope yet.
- Firebase Authentication and Firestore are the selected backend-demo services. There is no separate server API in scope.
- Hosting provider, detailed staff roles, and the production payment-verification process remain undecided.

## Evidence on Hand

- `demo.html` is a static, browser-local prototype with simulated sign-in and payment, sample products and orders, and demo copy. Its data and transaction states are not production evidence and must not be presented as real.

## Product Principles

- Make it possible to complete a purchase without creating an account.
- Keep order, payment, and inventory states trustworthy; clearly distinguish pending/manual payment from verified payment.
- Preserve the Kenya-specific delivery and currency context.
- Treat the prototype's sample records and simulated actions as placeholders, not customer or business facts.

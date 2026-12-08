---
version: 1
slug: "admin-html"
primary_target: "admin.html"
related_targets: []
---

# Admin POC

Scope: `admin.html`; web; Operate.

Audience and job: Store staff use the browser-based POC to review orders, fulfil shipments, adjust inventory, assess returns and refunds, answer customer requests, maintain the catalogue, and inspect store activity.

Proof and constraints: The screen uses synthetic sample records in browser-local storage. It is not connected to the storefront or backend; the passcode is only a demo gate. Keep these limits visible and never imply production authentication, shared state, or verified transactions. Preserve the existing workflows while improving clarity, validation, and navigation.

## Direction contract

THESIS: The Daily Edit makes store operations feel like a composed daily journal: editorial character around a dependable work surface, with urgent work first and records easy to trace. It refuses both a generic SaaS dashboard and a newspaper-shaped interface.

OWN-WORLD: Warm paper (#f4f1e9), deep evergreen (#263b32), muted sage, and a restrained brick (#8d4436) give the shell and states a complete palette. A portable editorial serif carries page titles; a clear sans and tabular numerals carry controls, statuses, and commerce data. Fine folio rules and generous section headings organize the page; standard navigation, forms, and tables remain familiar. The folio line identifies the current work area and clearly labels demo data.

STORY: Staff see what is waiting, understand the linked order, customer, payment, stock, and support context, then move the work forward. Every state distinguishes a request, a decision, and a completed action; pending payment is never presented as verified revenue.

FIRST VIEWPORT: A deep-green left rail groups Overview, Orders, Returns, Support, Products, Inventory, Customers, Reports, and Settings. On warm paper, a folio masthead establishes page and demo scope; the editorial heading leads into a plain next-action band. A ruled summary strip sits above a two-column work area: recent order table at left, inventory exceptions and the net-sales summary at right. Primary actions stay at the relevant queue, not in ornamental cards.

FORM: The Daily Edit, candidate 5 of 7; seed:979c2feedaa797f8.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

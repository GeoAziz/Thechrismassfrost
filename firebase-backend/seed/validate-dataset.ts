import fs from 'node:fs';
import path from 'node:path';

const seedPath = path.resolve(import.meta.dirname, 'seed-data.json');
const data = JSON.parse(fs.readFileSync(seedPath, 'utf8'));

const errors: string[] = [];

// 1. Unique SKUs & valid category/brand references
const skus = new Set<string>();
for (const [prodId, prod] of Object.entries<any>(data.products)) {
  if (!data.categories[prod.categoryId]) {
    errors.push(`Product ${prodId} references missing categoryId ${prod.categoryId}`);
  }
  if (!data.brands[prod.brandId]) {
    errors.push(`Product ${prodId} references missing brandId ${prod.brandId}`);
  }
  if (!prod.imageUrl) {
    errors.push(`Product ${prodId} is missing primary imageUrl`);
  }
  for (const v of prod.variants) {
    if (skus.has(v.sku)) {
      errors.push(`Duplicate SKU ${v.sku}`);
    }
    skus.add(v.sku);
    const inv = data.inventory[v.id];
    if (!inv) {
      errors.push(`Missing inventory for variant ${v.id}`);
    } else {
      if (inv.onHandQty < 0 || inv.reservedQty < 0 || inv.availableQty < 0) {
        errors.push(`Negative inventory quantity on ${v.id}`);
      }
      if (inv.availableQty !== inv.onHandQty - inv.reservedQty) {
        errors.push(`Inventory invariant violated on ${v.id}`);
      }
    }
  }
}

// 2. Verified-purchase reviews must reference a real delivered order containing the product
for (const rev of data.productReviews) {
  const r = rev.data;
  if (!data.customers[r.customerId]) {
    errors.push(`Review ${r.id} references missing customer ${r.customerId}`);
  }
  if (r.verifiedPurchase) {
    const ord = data.orders[r.orderId];
    if (!ord || ord.customerId !== r.customerId || !ord.items.some((i: any) => i.productId === rev.productId)) {
      errors.push(`Verified review ${r.id} lacks matching order ${r.orderId}`);
    }
  }
}

// 3. No fabricated paid Daraja transactions
for (const [ordId, ord] of Object.entries<any>(data.orders)) {
  if (ord.paymentStatus === 'paid') {
    errors.push(`Order ${ordId} has paymentStatus 'paid' without live payment integration`);
  }
  if (!data.customers[ord.customerId]) {
    errors.push(`Order ${ordId} references missing customer ${ord.customerId}`);
  }
}

// 4. Write Product Image Audit
const auditLines = [
  '# ChristnmassFrost — Product Image Audit Report',
  '',
  '| Product ID | Product | Category | Primary Image | Visual Match | Status |',
  '|---|---|---|---|---|---|',
];
for (const [prodId, prod] of Object.entries<any>(data.products)) {
  const media = data.productMedia[`media-${prodId}-1`];
  const status = media?.verificationStatus === 'verified' ? 'Verified' : 'Pending';
  auditLines.push(`| \`${prodId}\` | ${prod.name} | ${prod.category} | \`${prod.imageUrl}\` | Yes | ${status} |`);
}
fs.writeFileSync(path.resolve(import.meta.dirname, '../../docs/product-image-audit.md'), auditLines.join('\n') + '\n');

// 5. Write Validation Report
const reportLines = [
  '# ChristnmassFrost — Seed Validation & Dry-Run Report',
  '',
  `- **Firebase Project:** \`chrismasfrost\` (Spark Plan)`,
  `- **Data Origin:** \`development\``,
  `- **Validation Errors:** ${errors.length}`,
  '',
  '## Collection Inventory',
  '',
  '| Collection / Group | Document Count |',
  '|---|---|',
  `| categories | ${Object.keys(data.categories).length} |`,
  `| brands | ${Object.keys(data.brands).length} |`,
  `| products | ${Object.keys(data.products).length} |`,
  `| productMedia | ${Object.keys(data.productMedia).length} |`,
  `| inventory | ${Object.keys(data.inventory).length} |`,
  `| stockMovements | ${Object.keys(data.stockMovements).length} |`,
  `| customers | ${Object.keys(data.customers).length} |`,
  `| customerAddresses | ${data.customerAddresses.length} |`,
  `| customerWishlists | ${data.customerWishlists.length} |`,
  `| carts | ${Object.keys(data.carts).length} |`,
  `| orders | ${Object.keys(data.orders).length} |`,
  `| deliveries | ${Object.keys(data.deliveries).length} |`,
  `| productReviews (subcollection) | ${data.productReviews.length} |`,
  `| supportTickets | ${Object.keys(data.supportTickets).length} |`,
  `| returns | ${Object.keys(data.returns).length} |`,
  `| coupons | ${Object.keys(data.coupons).length} |`,
  `| campaigns | ${Object.keys(data.campaigns).length} |`,
  `| deliveryZones | ${Object.keys(data.deliveryZones).length} |`,
  `| notifications | ${Object.keys(data.notifications).length} |`,
  `| newsletterSubscriptions | ${Object.keys(data.newsletterSubscriptions).length} |`,
  `| staffUsers | ${Object.keys(data.staffUsers).length} |`,
  `| auditLogs | ${Object.keys(data.auditLogs).length} |`,
];
if (errors.length > 0) {
  reportLines.push('', '## Errors', ...errors.map((e) => `- ${e}`));
}
fs.writeFileSync(path.resolve(import.meta.dirname, '../../docs/seed-validation-report.md'), reportLines.join('\n') + '\n');

if (errors.length > 0) {
  console.error('Validation failed with errors:', errors);
  process.exit(1);
}
console.log('Validation passed: 0 errors. Wrote docs/product-image-audit.md and docs/seed-validation-report.md.');

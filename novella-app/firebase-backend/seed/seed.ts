import fs from 'node:fs';
import path from 'node:path';

/**
 * Seeds the local Firebase Auth + Firestore Emulator using Emulator REST endpoints.
 * Safe for Spark plan: uses local emulator admin bypass (`Authorization: Bearer owner`)
 * and never touches any production Firebase project or real credentials.
 */

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'novella-kenya-demo-placeholder';
const AUTH_EMULATOR_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099';
const FIRESTORE_EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';

interface AuthSeedUser {
  localId: string;
  email: string;
  password: string;
  displayName: string;
}

const DEMO_USERS: AuthSeedUser[] = [
  {
    localId: 'staff-demo-01',
    email: 'staff.demo@novella.example',
    password: 'demo-staff-password-123',
    displayName: 'Novella Demo Staff',
  },
  {
    localId: 'cust-amina-01',
    email: 'amina.demo@novella.example',
    password: 'demo-customer-password-123',
    displayName: 'Amina Wanjiku (Demo)',
  },
  {
    localId: 'cust-brian-02',
    email: 'brian.demo@novella.example',
    password: 'demo-customer-password-123',
    displayName: 'Brian Otieno (Demo)',
  },
];

async function seedAuthUser(user: AuthSeedUser) {
  const url = `http://${AUTH_EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-emulator-placeholder-key`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      localId: user.localId,
      email: user.email,
      password: user.password,
      displayName: user.displayName,
      returnSecureToken: true,
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    if (!text.includes('EMAIL_EXISTS')) {
      throw new Error(`Auth emulator seed failed for ${user.email}: ${text}`);
    }
  }
}

function toFirestoreValue(val: unknown): Record<string, unknown> {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (typeof val === 'string') return { stringValue: val };
  if (val instanceof Date) return { timestampValue: val.toISOString() };
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map((item) => toFirestoreValue(item)) } };
  }
  if (typeof val === 'object') {
    const fields: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      fields[k] = toFirestoreValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

async function writeDoc(docPath: string, data: Record<string, unknown>) {
  const url = `http://${FIRESTORE_EMULATOR_HOST}/v1/projects/${PROJECT_ID}/databases/(default)/documents/${docPath}`;
  const fields: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    fields[k] = toFirestoreValue(v);
  }
  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer owner',
    },
    body: JSON.stringify({ fields }),
  });
  if (!res.ok) {
    throw new Error(`Firestore emulator write failed at ${docPath}: ${await res.text()}`);
  }
}

async function main() {
  const raw = fs.readFileSync(path.resolve(process.cwd(), 'seed/seed-data.json'), 'utf8');
  const seed = JSON.parse(raw);
  const now = new Date();

  for (const user of DEMO_USERS) {
    await seedAuthUser(user);
  }

  // Provision initial staff account out-of-band (blocked from client SDKs in firestore.rules)
  await writeDoc('staffUsers/staff-demo-01', {
    uid: 'staff-demo-01',
    email: 'staff.demo@novella.example',
    role: 'admin',
    active: true,
    provisionedAt: now,
  });

  await writeDoc('storeSettings/public', seed.storeSettings);

  for (const zone of seed.deliveryZones) {
    await writeDoc(`deliveryZones/${zone.id}`, {
      name: zone.name,
      feeKes: zone.feeKes,
      estimatedDays: zone.estimatedDays,
      active: zone.active,
    });
  }

  for (const product of seed.products) {
    await writeDoc(`products/${product.id}`, {
      name: product.name,
      category: product.category,
      priceKes: product.priceKes,
      stock: product.stock,
      sku: product.sku,
      active: product.active,
      featured: product.featured,
      updatedAt: now,
    });
  }

  for (const coupon of seed.coupons) {
    await writeDoc(`coupons/${coupon.id}`, {
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minOrderKes: coupon.minOrderKes,
      active: coupon.active,
    });
  }

  for (const campaign of seed.campaigns) {
    await writeDoc(`campaigns/${campaign.id}`, {
      title: campaign.title,
      bannerText: campaign.bannerText,
      active: campaign.active,
    });
  }

  await writeDoc('customers/cust-amina-01', {
    uid: 'cust-amina-01',
    name: 'Amina Wanjiku (Demo)',
    email: 'amina.demo@novella.example',
    phone: '+254712345678',
    createdAt: now,
    updatedAt: now,
  });

  await writeDoc('customers/cust-amina-01/addresses/addr-westlands', {
    label: 'Westlands Residence (Placeholder)',
    recipientName: 'Amina Wanjiku',
    phone: '+254712345678',
    county: 'Nairobi',
    area: 'Westlands, Riverside Drive',
    landmark: 'Near Westgate Mall (Placeholder)',
    isDefault: true,
  });

  await writeDoc('customers/cust-amina-01/wishlist/P001', {
    productId: 'P001',
    addedAt: now,
  });

  await writeDoc('orders/ord-10479', {
    customerId: 'cust-amina-01',
    orderNumber: 'NV-10479',
    isGuest: false,
    customerName: 'Amina Wanjiku (Demo)',
    customerEmail: 'amina.demo@novella.example',
    customerPhone: '+254712345678',
    county: 'Nairobi',
    area: 'Westlands, Riverside Drive',
    landmark: 'Near Westgate Mall (Placeholder)',
    totalKes: 6208,
    paymentMethod: 'mpesa_manual',
    paymentStatus: 'paid',
    mpesaSubmittedCode: 'UD38DEMO9X',
    status: 'delivered',
    createdAt: now,
    updatedAt: now,
  });

  console.log('Seeded Novella Firebase Emulator Auth & Firestore with placeholder demo data.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

import { execFileSync } from 'node:child_process';
import 'dotenv/config';
import { INITIAL_DEMO_STATE } from '../src/data/seedData.js';
import { getFirestoreAccessToken, loadServiceAccountKey } from './firebaseAdmin.js';

function toFirestoreValue(val: unknown): Record<string, unknown> {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (typeof val === 'string') return { stringValue: val };
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map((v) => toFirestoreValue(v)) } };
  }
  if (typeof val === 'object') {
    const fields: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val)) {
      if (v !== undefined) {
        fields[k] = toFirestoreValue(v);
      }
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

function toFields(obj: Record<string, unknown>) {
  return (toFirestoreValue(obj) as { mapValue: { fields: Record<string, unknown> } }).mapValue.fields;
}

async function main() {
  const sa = loadServiceAccountKey();
  if (!sa) throw new Error('Service account key not found.');
  const token = await getFirestoreAccessToken(sa);
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents:commit`;

  const writes: Array<Record<string, unknown>> = [];

  for (const c of INITIAL_DEMO_STATE.campaigns) {
    writes.push({
      update: {
        name: `projects/${sa.project_id}/databases/(default)/documents/campaigns/${c.id}`,
        fields: toFields(c as unknown as Record<string, unknown>),
      },
    });
  }

  for (const z of INITIAL_DEMO_STATE.deliveryZones) {
    writes.push({
      update: {
        name: `projects/${sa.project_id}/databases/(default)/documents/deliveryZones/${z.id}`,
        fields: toFields(z as unknown as Record<string, unknown>),
      },
    });
  }

  for (const cp of INITIAL_DEMO_STATE.coupons) {
    writes.push({
      update: {
        name: `projects/${sa.project_id}/databases/(default)/documents/coupons/${cp.code}`,
        fields: toFields(cp as unknown as Record<string, unknown>),
      },
    });
  }

  writes.push({
    update: {
      name: `projects/${sa.project_id}/databases/(default)/documents/storeSettings/public`,
      fields: toFields(INITIAL_DEMO_STATE.settings as unknown as Record<string, unknown>),
    },
  });

  writes.push({
    update: {
      name: `projects/${sa.project_id}/databases/(default)/documents/staffUsers/staff-demo-01`,
      fields: toFields({
        uid: 'staff-demo-01',
        email: 'staff@thechrismassfrost.example',
        displayName: 'Store Operations Lead',
        role: 'admin',
        active: true,
        provisionedAt: new Date().toISOString(),
      }),
    },
  });

  // Mark first 12 products from export as featured: true
  const rawProducts = JSON.parse(
    execFileSync('unzip', ['-p', '/home/kernelghost/Documents/mudi/firestore-export-2026-12-08.zip', 'products.json'], {
      maxBuffer: 20 * 1024 * 1024,
      encoding: 'utf8',
    }),
  ) as Array<{ id: string }>;

  for (const p of rawProducts.slice(0, 12)) {
    writes.push({
      update: {
        name: `projects/${sa.project_id}/databases/(default)/documents/products/${p.id}`,
        fields: toFields({ featured: true }),
      },
      updateMask: { fieldPaths: ['featured'] },
    });
  }

  const res = await fetch(baseUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ writes }),
  });

  if (!res.ok) {
    throw new Error(`Firestore commit failed: ${res.status} ${await res.text()}`);
  }

  console.log(
    `Seeded ${INITIAL_DEMO_STATE.campaigns.length} campaigns, ${INITIAL_DEMO_STATE.deliveryZones.length} deliveryZones, ${INITIAL_DEMO_STATE.coupons.length} coupons, storeSettings/public, staffUsers/staff-demo-01, and marked 12 products featured.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

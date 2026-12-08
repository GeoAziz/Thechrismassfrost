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

  for (const acc of INITIAL_DEMO_STATE.accounts) {
    const { demoPassword: _pw, ...safeProfile } = acc;
    writes.push({
      update: {
        name: `projects/${sa.project_id}/databases/(default)/documents/customers/${acc.id}`,
        fields: toFields({ ...safeProfile, dataOrigin: 'development' }),
      },
    });
  }

  for (const order of INITIAL_DEMO_STATE.orders) {
    writes.push({
      update: {
        name: `projects/${sa.project_id}/databases/(default)/documents/orders/${order.id}`,
        fields: toFields({ ...order, dataOrigin: 'development' }),
      },
    });
  }

  for (const ticket of INITIAL_DEMO_STATE.supportTickets ?? []) {
    writes.push({
      update: {
        name: `projects/${sa.project_id}/databases/(default)/documents/supportTickets/${ticket.id}`,
        fields: toFields({ ...ticket, dataOrigin: 'development' }),
      },
    });
  }

  for (const ret of INITIAL_DEMO_STATE.returns ?? []) {
    writes.push({
      update: {
        name: `projects/${sa.project_id}/databases/(default)/documents/returnRequests/${ret.id}`,
        fields: toFields({ ...ret, dataOrigin: 'development' }),
      },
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
    `Seeded ${INITIAL_DEMO_STATE.accounts.length} customers, ${INITIAL_DEMO_STATE.orders.length} orders, ${(INITIAL_DEMO_STATE.supportTickets ?? []).length} supportTickets, and ${(INITIAL_DEMO_STATE.returns ?? []).length} returnRequests.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export interface ServiceAccountKey {
  project_id: string;
  private_key: string;
  client_email: string;
  token_uri: string;
}

export function loadServiceAccountKey(): ServiceAccountKey | null {
  const inlineJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (inlineJson) {
    try {
      const parsed = JSON.parse(inlineJson) as Partial<ServiceAccountKey>;
      if (parsed.project_id && parsed.private_key && parsed.client_email) {
        return {
          project_id: parsed.project_id,
          private_key: parsed.private_key.replace(/\\n/g, '\n'),
          client_email: parsed.client_email,
          token_uri: parsed.token_uri || 'https://oauth2.googleapis.com/token',
        };
      }
    } catch {
      // Fall through to file-based lookup
    }
  }
  const credPath =
    process.env.GOOGLE_APPLICATION_CREDENTIALS ||
    path.resolve(process.cwd(), 'serviceAccountkey.json.json');
  try {
    if (!fs.existsSync(credPath)) return null;
    const raw = fs.readFileSync(credPath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<ServiceAccountKey>;
    if (!parsed.project_id || !parsed.private_key || !parsed.client_email) return null;
    return {
      project_id: parsed.project_id,
      private_key: parsed.private_key,
      client_email: parsed.client_email,
      token_uri: parsed.token_uri || 'https://oauth2.googleapis.com/token',
    };
  } catch {
    return null;
  }
}

export async function getFirestoreAccessToken(sa: ServiceAccountKey): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const claim = Buffer.from(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/datastore',
      aud: sa.token_uri,
      exp: now + 3600,
      iat: now,
    }),
  ).toString('base64url');
  const unsigned = `${header}.${claim}`;
  const signature = crypto
    .createSign('RSA-SHA256')
    .update(unsigned)
    .sign(sa.private_key, 'base64url');
  const jwt = `${unsigned}.${signature}`;

  const res = await fetch(sa.token_uri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });
  if (!res.ok) {
    throw new Error(`Failed to obtain Firebase access token (${res.status})`);
  }
  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

function fromFirestoreValue(val: Record<string, unknown>): unknown {
  if ('nullValue' in val) return null;
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('stringValue' in val) return String(val.stringValue);
  if ('arrayValue' in val) {
    const arr = val.arrayValue as { values?: Array<Record<string, unknown>> };
    return (arr.values ?? []).map(fromFirestoreValue);
  }
  if ('mapValue' in val) {
    const map = val.mapValue as { fields?: Record<string, Record<string, unknown>> };
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(map.fields ?? {})) {
      out[k] = fromFirestoreValue(v);
    }
    return out;
  }
  return null;
}

let cachedProducts: { data: unknown[]; expiresAt: number } | null = null;

function toFirestoreValue(val: unknown): Record<string, unknown> {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (typeof val === 'string') return { stringValue: val };
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map(toFirestoreValue) } };
  }
  if (typeof val === 'object') {
    const fields: Record<string, Record<string, unknown>> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) fields[k] = toFirestoreValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

export async function fetchFirestoreDoc<T = unknown>(
  collectionName: string,
  docId: string,
): Promise<T | null> {
  const sa = loadServiceAccountKey();
  if (!sa) return null;
  try {
    const token = await getFirestoreAccessToken(sa);
    const url = `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents/${encodeURIComponent(collectionName)}/${encodeURIComponent(docId)}`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const doc = (await res.json()) as {
      name?: string;
      fields?: Record<string, Record<string, unknown>>;
    };
    if (!doc.fields) return null;
    const obj: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(doc.fields)) {
      obj[k] = fromFirestoreValue(v);
    }
    if (!obj.id) {
      obj.id = docId;
    }
    return obj as T;
  } catch {
    return null;
  }
}

export async function fetchFirestoreCollection<T = unknown>(collectionName: string): Promise<T[] | null> {
  const sa = loadServiceAccountKey();
  if (!sa) return null;
  try {
    const token = await getFirestoreAccessToken(sa);
    const url = `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents/${encodeURIComponent(collectionName)}?pageSize=200`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      documents?: Array<{ name: string; fields?: Record<string, Record<string, unknown>> }>;
    };
    return (data.documents ?? []).map((doc) => {
      const obj: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(doc.fields ?? {})) {
        obj[k] = fromFirestoreValue(v);
      }
      if (!obj.id) {
        const parts = doc.name.split('/');
        obj.id = parts[parts.length - 1];
      }
      return obj as T;
    });
  } catch {
    return null;
  }
}

export async function upsertFirestoreDoc(
  collectionName: string,
  doc: { id: string } & Record<string, unknown>,
): Promise<boolean> {
  const sa = loadServiceAccountKey();
  if (!sa || !doc.id) return false;
  try {
    const token = await getFirestoreAccessToken(sa);
    const url = `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents/${encodeURIComponent(collectionName)}/${encodeURIComponent(doc.id)}`;
    const fields: Record<string, Record<string, unknown>> = {};
    for (const [k, v] of Object.entries(doc)) {
      if (v !== undefined) fields[k] = toFirestoreValue(v);
    }
    const res = await fetch(url, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fields }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function upsertFirestoreProduct(product: { id: string } & Record<string, unknown>): Promise<boolean> {
  const sa = loadServiceAccountKey();
  if (!sa || !product.id) return false;
  try {
    const token = await getFirestoreAccessToken(sa);
    const url = `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents/products/${encodeURIComponent(product.id)}`;
    const fields: Record<string, Record<string, unknown>> = {};
    for (const [k, v] of Object.entries(product)) {
      if (v !== undefined) fields[k] = toFirestoreValue(v);
    }
    const res = await fetch(url, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fields }),
    });
    if (res.ok) {
      cachedProducts = null;
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function invalidateFirestoreProductsCache(): void {
  cachedProducts = null;
}

export async function fetchFirestoreProducts<T = unknown>(): Promise<T[] | null> {
  if (cachedProducts && cachedProducts.expiresAt > Date.now()) {
    return cachedProducts.data as T[];
  }
  const sa = loadServiceAccountKey();
  if (!sa) return null;
  try {
    const token = await getFirestoreAccessToken(sa);
    const url = `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents/products?pageSize=1000`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const body = (await res.json()) as {
      documents?: Array<{ fields?: Record<string, Record<string, unknown>> }>;
    };
    const items = (body.documents ?? []).map((doc) =>
      fromFirestoreValue({ mapValue: { fields: doc.fields ?? {} } }),
    );
    cachedProducts = { data: items, expiresAt: Date.now() + 60_000 };
    return items as T[];
  } catch {
    return null;
  }
}

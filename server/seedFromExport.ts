import { execFileSync } from 'node:child_process';
import 'dotenv/config';
import { getFirestoreAccessToken, loadServiceAccountKey } from './firebaseAdmin.js';
import type { Product, ProductCategory, ProductReview } from '../src/types/store.js';

const ZIP_PATH = '/home/kernelghost/Documents/mudi/firestore-export-2026-12-08.zip';

function readZipJson<T>(filename: string): T {
  const raw = execFileSync('unzip', ['-p', ZIP_PATH, filename], {
    maxBuffer: 20 * 1024 * 1024,
    encoding: 'utf8',
  });
  return JSON.parse(raw) as T;
}

function mapCategory(rawCategory?: string): ProductCategory {
  const c = (rawCategory || '').toLowerCase();
  if (c.includes('elec') || c.includes('phone') || c.includes('tech') || c.includes('audio')) {
    return 'Electronics';
  }
  if (c.includes('fashion') || c.includes('cloth') || c.includes('apparel') || c.includes('shoe')) {
    return 'Fashion';
  }
  if (c.includes('beauty') || c.includes('skin') || c.includes('cosmetic') || c.includes('hair')) {
    return 'Beauty';
  }
  if (c.includes('baby') || c.includes('kid') || c.includes('toy')) {
    return 'Baby & Kids';
  }
  if (c.includes('sport') || c.includes('fitness') || c.includes('gym')) {
    return 'Sports';
  }
  if (c.includes('book') || c.includes('stationery')) {
    return 'Books';
  }
  if (c.includes('grocer') || c.includes('food') || c.includes('drink') || c.includes('beverage')) {
    return 'Groceries';
  }
  return 'Home & Living';
}

function slugify(text: string, fallbackId: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return base ? `${base}-${fallbackId.slice(-6).toLowerCase()}` : fallbackId.toLowerCase();
}

interface RawProduct {
  id: string;
  name?: string;
  sku?: string;
  brand?: string;
  category?: string;
  description?: string;
  imageUrl?: string;
  price?: number;
  stock?: number;
  rating?: number;
  createdAt?: string;
}

interface RawReview {
  id: string;
  productId?: string;
  rating?: number;
  text?: string;
  comment?: string;
  customerName?: string;
  createdAt?: string;
}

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

export async function runSeed(dryRun = false) {
  const rawProducts = readZipJson<RawProduct[]>('products.json');
  const rawReviews = readZipJson<RawReview[]>('reviews.json');

  const reviewsByProduct = new Map<string, ProductReview[]>();
  for (const r of rawReviews) {
    if (!r.productId) continue;
    const list = reviewsByProduct.get(r.productId) ?? [];
    list.push({
      id: r.id,
      authorName: r.customerName || 'Verified Shopper',
      rating: Number(r.rating) || 5,
      title: 'Customer Review',
      comment: r.comment || r.text || '',
      createdAt: r.createdAt || new Date().toISOString(),
      isPlaceholder: false,
    });
    reviewsByProduct.set(r.productId, list);
  }

  const products: Product[] = rawProducts
    .filter((p) => p.id && p.name)
    .map((p) => {
      const priceKes = Math.max(100, Math.round(Number(p.price) || 1500));
      const stock = Math.max(0, Math.round(Number(p.stock) || 15));
      const reviews = reviewsByProduct.get(p.id) ?? [];
      return {
        id: p.id,
        slug: slugify(p.name!, p.id),
        name: p.name!.trim(),
        category: mapCategory(p.category),
        brand: (p.brand || 'ChristnmassFrost').trim(),
        shortDescription: (p.description || p.name!).slice(0, 140),
        description: p.description || p.name!,
        originNote: 'Imported catalogue item',
        specs: [],
        imageUrl: p.imageUrl || '/assets/placeholder-product.jpg',
        variants: [
          {
            id: `${p.id}-v1`,
            label: 'Standard',
            sku: p.sku || `SKU-${p.id.slice(0, 8).toUpperCase()}`,
            priceKes,
            stock,
          },
        ],
        featured: false,
        active: true,
        rating: Number(p.rating) || 4.5,
        reviewCount: reviews.length,
        createdAt: p.createdAt || new Date().toISOString(),
        reviews,
      };
    });

  console.log(`Transformed ${products.length} products and ${rawReviews.length} reviews.`);
  if (dryRun) return { count: products.length };

  const sa = loadServiceAccountKey();
  if (!sa) throw new Error('Service account key not found.');
  const token = await getFirestoreAccessToken(sa);
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents:commit`;

  const BATCH_SIZE = 50;
  for (let i = 0; i < products.length; i += BATCH_SIZE) {
    const chunk = products.slice(i, i + BATCH_SIZE);
    const writes = chunk.map((prod) => ({
      update: {
        name: `projects/${sa.project_id}/databases/(default)/documents/products/${prod.id}`,
        fields: (toFirestoreValue({ ...prod, dataOrigin: 'real' }) as { mapValue: { fields: Record<string, unknown> } }).mapValue.fields,
      },
    }));

    const res = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ writes }),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Firestore commit failed at batch ${i}: ${res.status} ${errText}`);
    }
    console.log(`Committed batch ${i}..${i + chunk.length - 1}`);
  }

  return { count: products.length };
}

if (process.argv[1]?.endsWith('seedFromExport.ts')) {
  const dryRun = process.argv.includes('--dry-run');
  runSeed(dryRun)
    .then((res) => console.log('Seed complete:', res))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

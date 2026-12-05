import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();

describe('Novella Firebase Backend Offline Contract & Security Checks', () => {
  const rules = fs.readFileSync(path.join(ROOT, 'firestore.rules'), 'utf8');
  const blueprint = JSON.parse(fs.readFileSync(path.join(ROOT, 'firebase-blueprint.json'), 'utf8'));
  const seed = JSON.parse(fs.readFileSync(path.join(ROOT, 'seed/seed-data.json'), 'utf8'));
  const firebaseJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'firebase.json'), 'utf8'));

  it('uses Spark-plan Auth + Firestore emulator only (no Cloud Functions)', () => {
    expect(firebaseJson.functions).toBeUndefined();
    expect(firebaseJson.emulators?.auth?.port).toBe(9099);
    expect(firebaseJson.emulators?.firestore?.port).toBe(8080);
  });

  it('enforces default-deny catch-all and blocks client writes to staffUsers', () => {
    expect(rules).toContain("rules_version = '2';");
    expect(rules).toContain('match /{document=**} {\n      allow read, write: if false;\n    }');
    expect(rules).toMatch(/match \/staffUsers\/\{uid\}[\s\S]*allow create, update, delete: if false;/);
  });

  it('covers every blueprint Firestore collection in firestore.rules', () => {
    const collectionRoots = Object.keys(blueprint.firestore).map((p) => p.split('/')[1]);
    for (const col of new Set(collectionRoots)) {
      expect(rules).toContain(`match /${col}/`);
    }
  });

  it('prevents customers from creating orders pre-marked paid', () => {
    expect(rules).toContain("incoming().paymentStatus == 'pending_verification'");
    expect(rules).toContain("incoming().paymentStatus == 'awaiting_delivery'");
  });

  it('contains aligned Kenyan categories, delivery zones, and only placeholder demo data', () => {
    expect(seed.notice).toContain('PLACEHOLDER DEMO DATA');
    expect(seed.storeSettings.currency).toBe('KES');
    expect(seed.deliveryZones.length).toBeGreaterThanOrEqual(6);
    expect(rules).toContain("'Electronics'");
    expect(rules).toContain("'Baby & Kids'");
    expect(rules).not.toMatch(/AIza[0-9A-Za-z\-_]{35}/);
  });
});

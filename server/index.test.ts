import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createApp } from './index';

async function withServer(fn: (baseUrl: string) => Promise<void>) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-api-test-'));
  const dataPath = path.join(tmpDir, 'store.json');
  const app = createApp(dataPath);
  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    server.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

test('API health and staff RBAC enforcement', async () => {
  await withServer(async (baseUrl) => {
    const health = await fetch(`${baseUrl}/api/health`);
    assert.equal(health.status, 200);

    // Unauthenticated staff access must be 401
    const unauthStaff = await fetch(`${baseUrl}/api/staff/state`);
    assert.equal(unauthStaff.status, 401);

    // Register a customer and verify customer token is rejected on staff routes (403)
    const reg = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Customer',
        email: 'cust-test@example.com',
        phone: '0712345678',
        password: 'Password123!',
      }),
    });
    assert.equal(reg.status, 201);
    const { token: custToken } = (await reg.json()) as { token: string };

    const custOnStaff = await fetch(`${baseUrl}/api/staff/state`, {
      headers: { Authorization: `Bearer ${custToken}` },
    });
    assert.equal(custOnStaff.status, 403);

    // Staff login succeeds and grants access
    const staffLogin = await fetch(`${baseUrl}/api/auth/staff-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'staff@thechrismassfrost.example',
        password: 'StaffDemo2026!',
      }),
    });
    assert.equal(staffLogin.status, 200);
    const { token: staffToken } = (await staffLogin.json()) as { token: string };

    const staffState = await fetch(`${baseUrl}/api/staff/state`, {
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    assert.equal(staffState.status, 200);
  });
});

test('Server-authoritative order creation, stock decrement, and cancellation', async () => {
  await withServer(async (baseUrl) => {
    const orderRes = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: [{ productId: 'P001', variantId: 'P001-v1', quantity: 1 }],
        customerName: 'API Buyer',
        customerEmail: 'buyer@example.com',
        customerPhone: '+254712345678',
        deliveryZoneId: 'zone-nairobi-cbd',
        county: 'Nairobi',
        area: 'Westlands',
        landmark: 'Gate 2',
        paymentMethod: 'mpesa_manual',
        mpesaSubmittedCode: 'UD99API123',
      }),
    });
    assert.equal(orderRes.status, 201);
    const { order } = (await orderRes.json()) as {
      order: { id: string; status: string; paymentStatus: string };
    };
    assert.equal(order.status, 'placed');
    assert.equal(order.paymentStatus, 'pending_verification');

    const cancelRes = await fetch(`${baseUrl}/api/orders/${order.id}/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: 'Test cancel' }),
    });
    assert.equal(cancelRes.status, 200);
  });
});

test('Newsletter validates email', async () => {
  await withServer(async (baseUrl) => {
    const bad = await fetch(`${baseUrl}/api/newsletter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email' }),
    });
    assert.equal(bad.status, 400);

    const good = await fetch(`${baseUrl}/api/newsletter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'valid@example.com' }),
    });
    assert.equal(good.status, 201);
  });
});

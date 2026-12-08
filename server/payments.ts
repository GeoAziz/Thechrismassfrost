import 'dotenv/config';

const STRIPE_API_BASE = 'https://api.stripe.com/v1';

function getPayPalBaseUrl(): string {
  return process.env.PAYPAL_MODE === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com';
}

export function getPaymentPublicConfig() {
  return {
    stripePublishableKey: process.env.STRIPE_PUBLISHABLE_KEY || '',
    paypalClientId: process.env.PAYPAL_CLIENT_ID || '',
    paypalMode: process.env.PAYPAL_MODE || 'sandbox',
  };
}

export async function createStripePaymentIntent(
  amountKes: number,
  orderId: string,
  orderNumber: string,
): Promise<{ id: string; clientSecret: string; status: string }> {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error('STRIPE_SECRET_KEY is not configured.');
  }
  const amountCents = Math.max(100, Math.round(amountKes * 100));
  const body = new URLSearchParams({
    amount: String(amountCents),
    currency: 'kes',
    'metadata[orderId]': orderId,
    'metadata[orderNumber]': orderNumber,
    'automatic_payment_methods[enabled]': 'true',
  });

  const res = await fetch(`${STRIPE_API_BASE}/payment_intents`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body,
  });
  const data = (await res.json()) as {
    id?: string;
    client_secret?: string;
    status?: string;
    error?: { message?: string };
  };
  if (!res.ok || !data.id || !data.client_secret) {
    throw new Error(data.error?.message || `Stripe error (${res.status})`);
  }
  return {
    id: data.id,
    clientSecret: data.client_secret,
    status: data.status || 'requires_payment_method',
  };
}

export async function retrieveStripePaymentIntent(
  paymentIntentId: string,
): Promise<{ id: string; status: string; amount: number }> {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error('STRIPE_SECRET_KEY is not configured.');
  }
  const res = await fetch(`${STRIPE_API_BASE}/payment_intents/${encodeURIComponent(paymentIntentId)}`, {
    headers: { Authorization: `Bearer ${secretKey}` },
  });
  const data = (await res.json()) as {
    id?: string;
    status?: string;
    amount?: number;
    error?: { message?: string };
  };
  if (!res.ok || !data.id) {
    throw new Error(data.error?.message || `Stripe retrieve error (${res.status})`);
  }
  return {
    id: data.id,
    status: data.status || 'unknown',
    amount: data.amount || 0,
  };
}

async function getPayPalAccessToken(): Promise<string> {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_SECRET_KEY;
  if (!clientId || !secret) {
    throw new Error('PAYPAL_CLIENT_ID or PAYPAL_SECRET_KEY is not configured.');
  }
  const auth = Buffer.from(`${clientId}:${secret}`).toString('base64');
  const res = await fetch(`${getPayPalBaseUrl()}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ grant_type: 'client_credentials' }),
  });
  const data = (await res.json()) as { access_token?: string; error_description?: string };
  if (!res.ok || !data.access_token) {
    throw new Error(data.error_description || `PayPal auth failed (${res.status})`);
  }
  return data.access_token;
}

export async function createPayPalOrder(
  amountKes: number,
  orderId: string,
  orderNumber: string,
): Promise<{ id: string; status: string; approveUrl?: string }> {
  const token = await getPayPalAccessToken();
  // PayPal does not support KES directly on all sandbox accounts; convert KES -> USD at 130 KES/USD for sandbox/checkout compatibility
  const amountUsd = Math.max(1, amountKes / 130).toFixed(2);
  const res = await fetch(`${getPayPalBaseUrl()}/v2/checkout/orders`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [
        {
          reference_id: orderId,
          custom_id: orderNumber,
          amount: {
            currency_code: 'USD',
            value: amountUsd,
          },
        },
      ],
    }),
  });
  const data = (await res.json()) as {
    id?: string;
    status?: string;
    links?: Array<{ rel: string; href: string }>;
    message?: string;
  };
  if (!res.ok || !data.id) {
    throw new Error(data.message || `PayPal create order failed (${res.status})`);
  }
  const approveUrl = data.links?.find((l) => l.rel === 'approve')?.href;
  return { id: data.id, status: data.status || 'CREATED', approveUrl };
}

export async function capturePayPalOrder(
  paypalOrderId: string,
): Promise<{ id: string; status: string }> {
  const token = await getPayPalAccessToken();
  const res = await fetch(
    `${getPayPalBaseUrl()}/v2/checkout/orders/${encodeURIComponent(paypalOrderId)}/capture`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    },
  );
  const data = (await res.json()) as { id?: string; status?: string; message?: string };
  if (!res.ok || !data.id) {
    throw new Error(data.message || `PayPal capture failed (${res.status})`);
  }
  return { id: data.id, status: data.status || 'UNKNOWN' };
}

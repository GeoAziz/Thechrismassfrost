const CUSTOMER_TOKEN_KEY = 'cf_customer_token';
const STAFF_TOKEN_KEY = 'cf_staff_token';

export function getCustomerToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(CUSTOMER_TOKEN_KEY);
}

export function setCustomerToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  if (token) {
    window.localStorage.setItem(CUSTOMER_TOKEN_KEY, token);
  } else {
    window.localStorage.removeItem(CUSTOMER_TOKEN_KEY);
  }
}

export function getStaffToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(STAFF_TOKEN_KEY);
}

export function setStaffToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  if (token) {
    window.localStorage.setItem(STAFF_TOKEN_KEY, token);
  } else {
    window.localStorage.removeItem(STAFF_TOKEN_KEY);
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { tokenType?: 'customer' | 'staff' | 'none' } = {},
): Promise<{ ok: true; data: T } | { ok: false; error: string; status: number }> {
  const { tokenType = 'customer', headers, ...rest } = options;
  const token =
    tokenType === 'staff'
      ? getStaffToken()
      : tokenType === 'customer'
        ? getCustomerToken()
        : null;

  try {
    const res = await fetch(path, {
      ...rest,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        error: typeof body.error === 'string' ? body.error : `Request failed (${res.status})`,
        status: res.status,
      };
    }
    return { ok: true, data: body as T };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error',
      status: 0,
    };
  }
}

import { INITIAL_DEMO_STATE } from '../data/seedData.js';
import {
  PRODUCT_CATEGORIES,
  type Campaign,
  type Coupon,
  type DeliveryAddress,
  type DeliveryZone,
  type DemoCustomerAccount,
  type DemoStoreState,
  type Order,
  type OrderStatus,
  type PaymentMethod,
  type Product,
  type ProductCategory,
  type ReturnRequest,
  type ReturnStatus,
  type StoreSettings,
  type SupportTicket,
  type TicketStatus,
} from '../types/store.js';

export const DEMO_STORAGE_KEY = 'novella_kenya_demo_v2';

export function cloneInitialState(): DemoStoreState {
  return JSON.parse(JSON.stringify(INITIAL_DEMO_STATE)) as DemoStoreState;
}

export function loadDemoState(): DemoStoreState {
  if (typeof window === 'undefined') {
    return cloneInitialState();
  }
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      return cloneInitialState();
    }
    const parsed = JSON.parse(raw) as Partial<DemoStoreState>;
    if (
      !parsed ||
      !Array.isArray(parsed.products) ||
      !Array.isArray(parsed.orders) ||
      !Array.isArray(parsed.deliveryZones)
    ) {
      return cloneInitialState();
    }
    return {
      ...cloneInitialState(),
      ...parsed,
    };
  } catch {
    return cloneInitialState();
  }
}

export function saveDemoState(state: DemoStoreState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted preview browsers
  }
}

export function resetDemoState(): DemoStoreState {
  const fresh = cloneInitialState();
  saveDemoState(fresh);
  return fresh;
}

export function formatKes(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `KES ${safe.toLocaleString('en-KE')}`;
}

export function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-KE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function isValidKenyanPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s()-]/g, '');
  return /^(\+?254|0)(7|1)\d{8}$/.test(cleaned);
}

export function getActiveCustomer(state: DemoStoreState): DemoCustomerAccount | null {
  if (!state.activeCustomerId) return null;
  return state.accounts.find((a) => a.id === state.activeCustomerId) ?? null;
}

export function getActiveWishlistIds(state: DemoStoreState): string[] {
  const customer = getActiveCustomer(state);
  return customer ? customer.wishlistProductIds : state.guestWishlistIds;
}

export function resolveDeliveryZone(
  state: DemoStoreState,
  zoneId?: string,
): DeliveryZone | null {
  const targetId = zoneId ?? state.selectedDeliveryZoneId;
  const activeZones = state.deliveryZones.filter((z) => z.active);
  return (
    activeZones.find((z) => z.id === targetId || z.name === targetId) ??
    activeZones[0] ??
    state.deliveryZones[0] ??
    null
  );
}

function isCouponExpired(coupon: Coupon): boolean {
  return coupon.expiresAt < new Date().toISOString().slice(0, 10);
}

export function getCartTotals(state: DemoStoreState, deliveryZoneId?: string) {
  let subtotalKes = 0;
  const resolvedItems = state.cart
    .map((item) => {
      const product = state.products.find((p) => p.id === item.productId);
      const variant = product?.variants.find((v) => v.id === item.variantId);
      if (!product || !variant) return null;
      const clampedQty = Math.max(1, Math.min(item.quantity, Math.max(variant.stock, 1)));
      const lineTotalKes = variant.priceKes * clampedQty;
      subtotalKes += lineTotalKes;
      return {
        product,
        variant,
        quantity: clampedQty,
        lineTotalKes,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  let discountKes = 0;
  let couponError: string | null = null;
  let validCoupon: Coupon | null = null;

  if (state.appliedCouponCode) {
    const code = state.appliedCouponCode.trim().toUpperCase();
    const found = state.coupons.find((c) => c.code.toUpperCase() === code);
    if (!found) {
      couponError = 'Coupon code not found in demo catalog.';
    } else if (!found.active) {
      couponError = 'This demo coupon is currently paused.';
    } else if (isCouponExpired(found)) {
      couponError = 'This coupon has expired.';
    } else if (subtotalKes < found.minOrderKes) {
      couponError = `Requires minimum subtotal of ${formatKes(found.minOrderKes)}.`;
    } else {
      validCoupon = found;
      discountKes =
        found.discountType === 'percent'
          ? Math.round((subtotalKes * found.discountValue) / 100)
          : Math.min(subtotalKes, found.discountValue);
    }
  }

  const afterDiscount = Math.max(0, subtotalKes - discountKes);
  const selectedZone = resolveDeliveryZone(state, deliveryZoneId);
  const qualifiesFreeDelivery =
    resolvedItems.length > 0 && afterDiscount >= state.settings.freeDeliveryThresholdKes;

  const deliveryFeeKes =
    resolvedItems.length === 0
      ? 0
      : qualifiesFreeDelivery
        ? 0
        : (selectedZone?.feeKes ?? 0);

  const totalKes = afterDiscount + deliveryFeeKes;

  return {
    items: resolvedItems,
    subtotalKes,
    discountKes,
    validCoupon,
    couponError,
    selectedZone,
    deliveryFeeKes,
    totalKes,
    qualifiesFreeDelivery,
  };
}

export function validateCouponCode(
  state: DemoStoreState,
  codeInput: string,
  subtotalKes: number,
): { ok: true; coupon: Coupon } | { ok: false; error: string } {
  const code = codeInput.trim().toUpperCase();
  if (!code) return { ok: false, error: 'Enter a coupon code.' };
  const found = state.coupons.find((c) => c.code.toUpperCase() === code);
  if (!found) return { ok: false, error: 'Invalid or unrecognized coupon code.' };
  if (!found.active) return { ok: false, error: 'This coupon is currently inactive.' };
  if (isCouponExpired(found)) return { ok: false, error: 'This coupon has expired.' };
  if (subtotalKes < found.minOrderKes) {
    return { ok: false, error: `Minimum order of ${formatKes(found.minOrderKes)} required.` };
  }
  return { ok: true, coupon: found };
}

export function toggleWishlist(state: DemoStoreState, productId: string): DemoStoreState {
  const customer = getActiveCustomer(state);
  if (!customer) {
    const exists = state.guestWishlistIds.includes(productId);
    return {
      ...state,
      guestWishlistIds: exists
        ? state.guestWishlistIds.filter((id) => id !== productId)
        : [...state.guestWishlistIds, productId],
    };
  }
  const exists = customer.wishlistProductIds.includes(productId);
  return {
    ...state,
    accounts: state.accounts.map((acc) =>
      acc.id === customer.id
        ? {
            ...acc,
            wishlistProductIds: exists
              ? acc.wishlistProductIds.filter((id) => id !== productId)
              : [...acc.wishlistProductIds, productId],
          }
        : acc,
    ),
  };
}

export function addToCart(
  state: DemoStoreState,
  productId: string,
  variantId: string,
  quantity = 1,
): { state: DemoStoreState; error?: string } {
  const product = state.products.find((p) => p.id === productId && p.active);
  const variant = product?.variants.find((v) => v.id === variantId);
  if (!product || !variant) {
    return { state, error: 'Product variant unavailable.' };
  }
  if (variant.stock <= 0) {
    return { state, error: 'This variant is currently out of stock.' };
  }
  const existing = state.cart.find(
    (c) => c.productId === productId && c.variantId === variantId,
  );
  const requestedQty = (existing?.quantity ?? 0) + quantity;
  if (requestedQty > variant.stock) {
    return { state, error: `Only ${variant.stock} available in demo stock.` };
  }
  const nextCart = existing
    ? state.cart.map((c) =>
        c.productId === productId && c.variantId === variantId
          ? { ...c, quantity: requestedQty }
          : c,
      )
    : [...state.cart, { productId, variantId, quantity: requestedQty }];
  return {
    state: {
      ...state,
      cart: nextCart,
    },
  };
}

export function updateCartQuantity(
  state: DemoStoreState,
  productId: string,
  variantId: string,
  quantity: number,
): DemoStoreState {
  if (quantity <= 0) {
    return {
      ...state,
      cart: state.cart.filter(
        (c) => !(c.productId === productId && c.variantId === variantId),
      ),
    };
  }
  const product = state.products.find((p) => p.id === productId);
  const variant = product?.variants.find((v) => v.id === variantId);
  const maxStock = variant ? Math.max(1, variant.stock) : quantity;
  return {
    ...state,
    cart: state.cart.map((c) =>
      c.productId === productId && c.variantId === variantId
        ? { ...c, quantity: Math.min(quantity, maxStock) }
        : c,
    ),
  };
}

export interface PlaceOrderInput {
  isGuest: boolean;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryZoneId: string;
  county: string;
  area: string;
  landmark: string;
  deliveryNotes?: string;
  saveAddressToAccount?: boolean;
  addressLabel?: string;
  paymentMethod: PaymentMethod;
  mpesaSubmittedCode?: string;
  idempotencyKey?: string;
}

export function placeDemoOrder(
  state: DemoStoreState,
  input: PlaceOrderInput,
): { state: DemoStoreState; order?: Order; error?: string } {
  if (input.idempotencyKey) {
    const existing = state.orders.find((o) => o.idempotencyKey === input.idempotencyKey);
    if (existing) {
      return { state, order: existing };
    }
  }
  const totals = getCartTotals(state, input.deliveryZoneId);
  if (totals.items.length === 0) {
    return { state, error: 'Your shopping bag is empty.' };
  }
  for (const item of totals.items) {
    if (item.variant.stock < item.quantity) {
      return {
        state,
        error: `Insufficient demo stock for ${item.product.name} (${item.variant.label}).`,
      };
    }
  }
  if (!input.customerName.trim() || !input.customerEmail.trim()) {
    return { state, error: 'Please provide your name and email address.' };
  }
  if (!isValidKenyanPhone(input.customerPhone)) {
    return {
      state,
      error: 'Enter a valid Kenyan phone number (e.g. +254 712 345 678 or 0712345678).',
    };
  }
  if (!input.area.trim() || !input.landmark.trim()) {
    return { state, error: 'Please provide your delivery area and nearest landmark.' };
  }

  const now = new Date().toISOString();
  const maxOrderNum = state.orders.reduce((max, o) => {
    const parsed = Number.parseInt(o.orderNumber.replace(/^NV-/, ''), 10);
    return Number.isFinite(parsed) && parsed > max ? parsed : max;
  }, 10482);
  const orderNumber = `NV-${maxOrderNum + 1}`;
  const orderId = `ord-${Date.now()}`;
  const activeCustomer = input.isGuest ? null : getActiveCustomer(state);

  // IMPORTANT: Never mark payments as 'paid' automatically upon checkout submission.
  const paymentStatus =
    input.paymentMethod === 'mpesa_manual' ? 'pending_verification' : 'awaiting_delivery';
  const cleanedMpesa = input.mpesaSubmittedCode?.trim().toUpperCase() || undefined;

  const newOrder: Order = {
    id: orderId,
    orderNumber,
    customerId: activeCustomer ? activeCustomer.id : null,
    isGuest: !activeCustomer,
    customerName: input.customerName.trim(),
    customerEmail: input.customerEmail.trim().toLowerCase(),
    customerPhone: input.customerPhone.trim(),
    deliveryZone: totals.selectedZone?.name ?? input.county,
    shippingAddress: {
      county: input.county,
      area: input.area.trim(),
      landmark: input.landmark.trim(),
      deliveryNotes: input.deliveryNotes?.trim() || undefined,
    },
    items: totals.items.map((entry) => ({
      productId: entry.product.id,
      variantId: entry.variant.id,
      productName: entry.product.name,
      variantLabel: entry.variant.label,
      sku: entry.variant.sku,
      unitPriceKes: entry.variant.priceKes,
      quantity: entry.quantity,
      lineTotalKes: entry.lineTotalKes,
    })),
    subtotalKes: totals.subtotalKes,
    discountKes: totals.discountKes,
    couponCode: totals.validCoupon ? totals.validCoupon.code : null,
    deliveryFeeKes: totals.deliveryFeeKes,
    totalKes: totals.totalKes,
    paymentMethod: input.paymentMethod,
    paymentStatus,
    mpesaSubmittedCode: cleanedMpesa,
    idempotencyKey: input.idempotencyKey,
    status: 'placed',
    createdAt: now,
    updatedAt: now,
    isPlaceholder: true,
    timeline: [
      {
        id: `tl-${Date.now()}`,
        timestamp: now,
        actor: 'customer',
        label:
          input.paymentMethod === 'mpesa_manual'
            ? 'Demo order placed — awaiting manual M-Pesa verification'
            : 'Demo order placed — Cash on Delivery',
        note: cleanedMpesa ? `Submitted M-Pesa ref ${cleanedMpesa} (unverified)` : undefined,
      },
    ],
  };

  const nextProducts = state.products.map((product) => ({
    ...product,
    variants: product.variants.map((variant) => {
      const ordered = totals.items.find(
        (i) => i.product.id === product.id && i.variant.id === variant.id,
      );
      return ordered
        ? { ...variant, stock: Math.max(0, variant.stock - ordered.quantity) }
        : variant;
    }),
  }));

  const nextCoupons = totals.validCoupon
    ? state.coupons.map((c) =>
        c.id === totals.validCoupon?.id ? { ...c, usageCount: c.usageCount + 1 } : c,
      )
    : state.coupons;

  let nextAccounts = state.accounts;
  if (activeCustomer && input.saveAddressToAccount) {
    const newAddr: DeliveryAddress = {
      id: `addr-${Date.now()}`,
      label: input.addressLabel?.trim() || `${input.county} Address`,
      recipientName: input.customerName.trim(),
      phone: input.customerPhone.trim(),
      county: input.county,
      area: input.area.trim(),
      landmark: input.landmark.trim(),
      isDefault: activeCustomer.addresses.length === 0,
    };
    nextAccounts = state.accounts.map((acc) =>
      acc.id === activeCustomer.id
        ? { ...acc, addresses: [...acc.addresses, newAddr] }
        : acc,
    );
  }

  return {
    order: newOrder,
    state: {
      ...state,
      products: nextProducts,
      coupons: nextCoupons,
      accounts: nextAccounts,
      cart: [],
      appliedCouponCode: null,
      selectedDeliveryZoneId: totals.selectedZone?.id ?? state.selectedDeliveryZoneId,
      orders: [newOrder, ...state.orders],
    },
  };
}

export function cancelDemoOrder(
  state: DemoStoreState,
  orderId: string,
  reason: string,
  actor: 'customer' | 'staff',
): { state: DemoStoreState; error?: string } {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return { state, error: 'Order not found.' };
  if (order.status === 'dispatched' || order.status === 'delivered') {
    return {
      state,
      error: 'Dispatched or delivered orders cannot be cancelled; submit a return instead.',
    };
  }
  if (order.status === 'cancelled') {
    return { state, error: 'Order is already cancelled.' };
  }

  const now = new Date().toISOString();
  const nextProducts = state.products.map((product) => ({
    ...product,
    variants: product.variants.map((variant) => {
      const item = order.items.find(
        (i) => i.productId === product.id && i.variantId === variant.id,
      );
      return item ? { ...variant, stock: variant.stock + item.quantity } : variant;
    }),
  }));

  const nextOrders = state.orders.map((o) =>
    o.id === orderId
      ? {
          ...o,
          status: 'cancelled' as OrderStatus,
          paymentStatus: o.paymentStatus === 'paid' ? ('refunded' as const) : o.paymentStatus,
          cancellationReason: reason.trim() || 'Cancelled by request',
          updatedAt: now,
          timeline: [
            ...o.timeline,
            {
              id: `tl-${Date.now()}`,
              timestamp: now,
              actor,
              label: 'Order cancelled & demo stock restored',
              note: reason.trim() || undefined,
            },
          ],
        }
      : o,
  );

  return {
    state: {
      ...state,
      products: nextProducts,
      orders: nextOrders,
    },
  };
}

export function verifyOrderPaymentByStaff(
  state: DemoStoreState,
  orderId: string,
  outcome: 'paid' | 'verification_failed',
  staffNote: string,
  staffActor = 'Demo Staff Desk',
): DemoStoreState {
  const now = new Date().toISOString();
  return {
    ...state,
    orders: state.orders.map((o) => {
      if (o.id !== orderId) return o;
      const nextStatus: OrderStatus =
        outcome === 'paid' && o.status === 'placed' ? 'confirmed' : o.status;
      return {
        ...o,
        paymentStatus: outcome,
        status: nextStatus,
        mpesaVerifiedByStaff: outcome === 'paid' ? staffActor : undefined,
        updatedAt: now,
        timeline: [
          ...o.timeline,
          {
            id: `tl-${Date.now()}`,
            timestamp: now,
            actor: 'staff',
            label:
              outcome === 'paid'
                ? o.paymentMethod === 'mpesa_manual'
                  ? 'M-Pesa payment verified manually (Demo)'
                  : 'COD cash collected & marked paid (Demo)'
                : 'M-Pesa verification flagged as unmatched (Demo)',
            note: staffNote.trim() || undefined,
          },
        ],
      };
    }),
  };
}

const ALLOWED_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  placed: ['confirmed', 'cancelled'],
  confirmed: ['packed', 'cancelled'],
  packed: ['dispatched', 'cancelled'],
  dispatched: ['delivered'],
  delivered: [],
  cancelled: [],
};

export function advanceOrderStatusByStaff(
  state: DemoStoreState,
  orderId: string,
  nextStatus: OrderStatus,
  courierNote?: string,
  staffActor = 'Demo Staff Desk',
): DemoStoreState {
  const now = new Date().toISOString();
  return {
    ...state,
    orders: state.orders.map((o) => {
      if (o.id !== orderId) return o;
      if (!ALLOWED_ORDER_TRANSITIONS[o.status].includes(nextStatus)) {
        return o;
      }
      if (
        (nextStatus === 'dispatched' || nextStatus === 'delivered') &&
        o.paymentMethod === 'mpesa_manual' &&
        o.paymentStatus !== 'paid'
      ) {
        return o;
      }
      return {
        ...o,
        status: nextStatus,
        courierNote: courierNote?.trim() || o.courierNote,
        updatedAt: now,
        timeline: [
          ...o.timeline,
          {
            id: `tl-${Date.now()}`,
            timestamp: now,
            actor: 'staff',
            label: `Order marked ${nextStatus} (${staffActor})`,
            note: courierNote?.trim() || undefined,
          },
        ],
      };
    }),
  };
}

export function createReturnRequest(
  state: DemoStoreState,
  input: {
    orderId: string;
    itemSummary: string;
    reason: string;
    conditionNote: string;
    refundPreference: 'mpesa_manual_refund' | 'store_credit_demo';
    requestedAmountKes?: number;
  },
): { state: DemoStoreState; returnReq?: ReturnRequest; error?: string } {
  const order = state.orders.find((o) => o.id === input.orderId);
  if (!order) return { state, error: 'Order not found.' };
  if (order.status !== 'delivered') {
    return { state, error: 'Returns can only be requested for delivered orders.' };
  }
  const hasActiveReturn = state.returns.some(
    (r) => r.orderId === order.id && r.status !== 'rejected',
  );
  if (hasActiveReturn) {
    return { state, error: 'A return request already exists for this order.' };
  }
  const requestedAmountKes =
    typeof input.requestedAmountKes === 'number' && input.requestedAmountKes > 0
      ? Math.min(input.requestedAmountKes, order.totalKes)
      : order.totalKes;
  const now = new Date().toISOString();
  const returnReq: ReturnRequest = {
    id: `ret-${Date.now()}`,
    orderId: order.id,
    orderNumber: order.orderNumber,
    customerId: order.customerId,
    customerEmail: order.customerEmail,
    itemSummary: input.itemSummary.trim(),
    reason: input.reason.trim(),
    conditionNote: input.conditionNote.trim(),
    refundPreference: input.refundPreference,
    requestedAmountKes,
    status: 'requested',
    createdAt: now,
    updatedAt: now,
    isPlaceholder: true,
  };
  return {
    returnReq,
    state: {
      ...state,
      returns: [returnReq, ...state.returns],
    },
  };
}

export function updateReturnStatusByStaff(
  state: DemoStoreState,
  returnId: string,
  status: ReturnStatus,
  staffNote: string,
  staffActor = 'Demo Staff Desk',
): DemoStoreState {
  const now = new Date().toISOString();
  const targetReturn = state.returns.find((r) => r.id === returnId);
  if (!targetReturn) return state;

  const nextReturns = state.returns.map((r) =>
    r.id === returnId
      ? {
          ...r,
          status,
          staffNote: staffNote.trim() || r.staffNote,
          updatedAt: now,
        }
      : r,
  );

  const nextOrders =
    status === 'refunded'
      ? state.orders.map((o) =>
          o.id === targetReturn.orderId
            ? {
                ...o,
                paymentStatus: o.paymentStatus === 'paid' ? ('refunded' as const) : o.paymentStatus,
                updatedAt: now,
                timeline: [
                  ...o.timeline,
                  {
                    id: `tl-${Date.now()}`,
                    timestamp: now,
                    actor: 'staff' as const,
                    label: `Return refunded & payment marked refunded (${staffActor})`,
                    note: staffNote.trim() || undefined,
                  },
                ],
              }
            : o,
        )
      : state.orders;

  return {
    ...state,
    returns: nextReturns,
    orders: nextOrders,
  };
}

export function createSupportTicket(
  state: DemoStoreState,
  input: {
    customerName: string;
    customerEmail: string;
    orderNumber?: string;
    topic: SupportTicket['topic'];
    subject: string;
    message: string;
  },
): DemoStoreState {
  const now = new Date().toISOString();
  const active = getActiveCustomer(state);
  const ticket: SupportTicket = {
    id: `tkt-${Date.now()}`,
    ticketNumber: `TKT-${302 + state.tickets.length}`,
    customerId: active ? active.id : null,
    customerName: input.customerName.trim(),
    customerEmail: input.customerEmail.trim().toLowerCase(),
    orderNumber: input.orderNumber?.trim() || undefined,
    topic: input.topic,
    subject: input.subject.trim(),
    status: 'open',
    createdAt: now,
    updatedAt: now,
    isPlaceholder: true,
    messages: [
      {
        id: `msg-${Date.now()}`,
        sender: 'customer',
        senderName: input.customerName.trim(),
        body: input.message.trim(),
        createdAt: now,
      },
    ],
  };
  return {
    ...state,
    tickets: [ticket, ...state.tickets],
  };
}

export function replyToTicketByStaff(
  state: DemoStoreState,
  ticketId: string,
  replyBody: string,
  nextStatus: TicketStatus,
): DemoStoreState {
  const now = new Date().toISOString();
  return {
    ...state,
    tickets: state.tickets.map((t) =>
      t.id === ticketId
        ? {
            ...t,
            status: nextStatus,
            updatedAt: now,
            messages: replyBody.trim()
              ? [
                  ...t.messages,
                  {
                    id: `msg-${Date.now()}`,
                    sender: 'staff',
                    senderName: 'TheChrismassFrost Demo Support',
                    body: replyBody.trim(),
                    createdAt: now,
                  },
                ]
              : t.messages,
          }
        : t,
    ),
  };
}

export function signInDemoCustomer(
  state: DemoStoreState,
  email: string,
  password: string,
): { state: DemoStoreState; error?: string } {
  const found = state.accounts.find(
    (a) => a.email.toLowerCase() === email.trim().toLowerCase(),
  );
  if (!found || found.demoPassword !== password) {
    return {
      state,
      error:
        'Demo account not found or password mismatch. Try amina.demo@thechrismassfrost.example / demo-password.',
    };
  }
  return {
    state: {
      ...state,
      activeCustomerId: found.id,
    },
  };
}

export function registerDemoCustomer(
  state: DemoStoreState,
  input: { name: string; email: string; phone: string; password: string },
): { state: DemoStoreState; error?: string } {
  const normalizedEmail = input.email.trim().toLowerCase();
  if (state.accounts.some((a) => a.email.toLowerCase() === normalizedEmail)) {
    return { state, error: 'A demo account with that email already exists.' };
  }
  if (!isValidKenyanPhone(input.phone)) {
    return { state, error: 'Enter a valid Kenyan phone number (e.g. +254 712 345 678).' };
  }
  const newAcc: DemoCustomerAccount = {
    id: `cust-${Date.now()}`,
    name: input.name.trim(),
    email: normalizedEmail,
    phone: input.phone.trim(),
    demoPassword: input.password,
    addresses: [],
    wishlistProductIds: [...state.guestWishlistIds],
    createdAt: new Date().toISOString(),
    isPlaceholder: true,
  };
  return {
    state: {
      ...state,
      accounts: [...state.accounts, newAcc],
      activeCustomerId: newAcc.id,
      guestWishlistIds: [],
    },
  };
}

export function addOrUpdateCustomerAddress(
  state: DemoStoreState,
  customerId: string,
  addr: Omit<DeliveryAddress, 'id'> & { id?: string },
): DemoStoreState {
  return {
    ...state,
    accounts: state.accounts.map((acc) => {
      if (acc.id !== customerId) return acc;
      const targetId = addr.id ?? `addr-${Date.now()}`;
      const baseList = addr.isDefault
        ? acc.addresses.map((a) => ({ ...a, isDefault: false }))
        : acc.addresses;
      const exists = baseList.some((a) => a.id === targetId);
      const nextAddresses = exists
        ? baseList.map((a) => (a.id === targetId ? { ...addr, id: targetId } : a))
        : [...baseList, { ...addr, id: targetId }];
      return { ...acc, addresses: nextAddresses };
    }),
  };
}

export function deleteCustomerAddress(
  state: DemoStoreState,
  customerId: string,
  addressId: string,
): DemoStoreState {
  return {
    ...state,
    accounts: state.accounts.map((acc) => {
      if (acc.id !== customerId) return acc;
      const filtered = acc.addresses.filter((a) => a.id !== addressId);
      if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
        filtered[0] = { ...filtered[0], isDefault: true };
      }
      return { ...acc, addresses: filtered };
    }),
  };
}

export function addDemoReview(
  state: DemoStoreState,
  productId: string,
  input: { authorName: string; rating: number; title: string; comment: string },
): DemoStoreState {
  return {
    ...state,
    products: state.products.map((p) =>
      p.id === productId
        ? {
            ...p,
            reviewCount: p.reviewCount + 1,
            reviews: [
              {
                id: `rev-${Date.now()}`,
                authorName: `${input.authorName.trim()} (Demo Review)`,
                rating: Math.max(1, Math.min(5, input.rating)),
                title: input.title.trim(),
                comment: input.comment.trim(),
                createdAt: new Date().toISOString(),
                isPlaceholder: true,
              },
              ...p.reviews,
            ],
          }
        : p,
    ),
  };
}

export function subscribeNewsletterEmail(
  state: DemoStoreState,
  rawEmail: string,
): { state: DemoStoreState; alreadySubscribed: boolean } {
  const email = rawEmail.trim().toLowerCase();
  if (!email) return { state, alreadySubscribed: false };
  if (state.newsletterSubscriptions.includes(email)) {
    return { state, alreadySubscribed: true };
  }
  return {
    alreadySubscribed: false,
    state: {
      ...state,
      newsletterSubscriptions: [...state.newsletterSubscriptions, email],
    },
  };
}

export function upsertProductByStaff(
  state: DemoStoreState,
  product: Product,
): DemoStoreState {
  const exists = state.products.some((p) => p.id === product.id);
  return {
    ...state,
    products: exists
      ? state.products.map((p) => (p.id === product.id ? product : p))
      : [product, ...state.products],
  };
}

export function adjustVariantStockByStaff(
  state: DemoStoreState,
  productId: string,
  variantId: string,
  nextStock: number,
): DemoStoreState {
  return {
    ...state,
    products: state.products.map((p) =>
      p.id === productId
        ? {
            ...p,
            variants: p.variants.map((v) =>
              v.id === variantId ? { ...v, stock: Math.max(0, nextStock) } : v,
            ),
          }
        : p,
    ),
  };
}

export function upsertCouponByStaff(state: DemoStoreState, coupon: Coupon): DemoStoreState {
  const exists = state.coupons.some((c) => c.id === coupon.id);
  return {
    ...state,
    coupons: exists
      ? state.coupons.map((c) => (c.id === coupon.id ? coupon : c))
      : [coupon, ...state.coupons],
  };
}

export function upsertCampaignByStaff(
  state: DemoStoreState,
  campaign: Campaign,
): DemoStoreState {
  const exists = state.campaigns.some((c) => c.id === campaign.id);
  return {
    ...state,
    campaigns: exists
      ? state.campaigns.map((c) => (c.id === campaign.id ? campaign : c))
      : [campaign, ...state.campaigns],
  };
}

export function upsertDeliveryZoneByStaff(
  state: DemoStoreState,
  zone: DeliveryZone,
): DemoStoreState {
  const exists = state.deliveryZones.some((z) => z.id === zone.id);
  return {
    ...state,
    deliveryZones: exists
      ? state.deliveryZones.map((z) => (z.id === zone.id ? zone : z))
      : [...state.deliveryZones, zone],
  };
}

export function updateStoreSettingsByStaff(
  state: DemoStoreState,
  settings: StoreSettings,
): DemoStoreState {
  return {
    ...state,
    settings,
  };
}

export function computeDemoAnalytics(state: DemoStoreState) {
  const activeOrders = state.orders.filter((o) => o.status !== 'cancelled');
  const gmvKes = activeOrders.reduce((acc, o) => acc + o.totalKes, 0);
  const paidOrders = activeOrders.filter((o) => o.paymentStatus === 'paid');
  const verifiedPaidKes = paidOrders.reduce((acc, o) => acc + o.totalKes, 0);
  const averagePaidOrderKes = paidOrders.length
    ? Math.round(verifiedPaidKes / paidOrders.length)
    : 0;
  const unitsSold = activeOrders.reduce(
    (acc, o) => acc + o.items.reduce((sum, i) => sum + i.quantity, 0),
    0,
  );
  const totalStockUnits = state.products.reduce(
    (acc, p) => acc + p.variants.reduce((s, v) => s + v.stock, 0),
    0,
  );
  const pendingVerificationCount = state.orders.filter(
    (o) => o.paymentStatus === 'pending_verification',
  ).length;
  const pendingFulfillmentCount = state.orders.filter(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled',
  ).length;
  const awaitingCodCount = state.orders.filter(
    (o) => o.paymentStatus === 'awaiting_delivery' && o.status !== 'cancelled',
  ).length;

  const lowStockVariants: Array<{
    productId: string;
    productName: string;
    variantId: string;
    variantLabel: string;
    sku: string;
    stock: number;
  }> = [];
  for (const product of state.products) {
    for (const variant of product.variants) {
      if (variant.stock <= 10) {
        lowStockVariants.push({
          productId: product.id,
          productName: product.name,
          variantId: variant.id,
          variantLabel: variant.label,
          sku: variant.sku,
          stock: variant.stock,
        });
      }
    }
  }

  const categoryTotals: Record<ProductCategory, number> = {
    Electronics: 0,
    Fashion: 0,
    'Home & Living': 0,
    Beauty: 0,
    'Baby & Kids': 0,
    Sports: 0,
    Books: 0,
    Groceries: 0,
  };
  for (const cat of PRODUCT_CATEGORIES) {
    categoryTotals[cat] = 0;
  }

  for (const order of activeOrders) {
    for (const item of order.items) {
      const prod = state.products.find((p) => p.id === item.productId);
      if (prod && prod.category in categoryTotals) {
        categoryTotals[prod.category] += item.lineTotalKes;
      }
    }
  }

  // Build customer directory aggregated from seeded accounts + guest orders
  const directoryMap = new Map<
    string,
    {
      name: string;
      email: string;
      phone: string;
      orders: number;
      spentKes: number;
      isGuestOnly: boolean;
    }
  >();

  for (const acc of state.accounts) {
    directoryMap.set(acc.email.toLowerCase(), {
      name: acc.name,
      email: acc.email,
      phone: acc.phone,
      orders: 0,
      spentKes: 0,
      isGuestOnly: false,
    });
  }

  for (const order of activeOrders) {
    const key = order.customerEmail.toLowerCase();
    const existing = directoryMap.get(key);
    if (existing) {
      existing.orders += 1;
      existing.spentKes += order.totalKes;
    } else {
      directoryMap.set(key, {
        name: order.customerName,
        email: order.customerEmail,
        phone: order.customerPhone,
        orders: 1,
        spentKes: order.totalKes,
        isGuestOnly: order.isGuest,
      });
    }
  }

  return {
    gmvKes,
    verifiedPaidKes,
    paidOrdersCount: paidOrders.length,
    averagePaidOrderKes,
    unitsSold,
    totalStockUnits,
    pendingVerificationCount,
    pendingFulfillmentCount,
    awaitingCodCount,
    totalOrders: state.orders.length,
    openReturnsCount: state.returns.filter(
      (r) => r.status === 'requested' || r.status === 'approved',
    ).length,
    openTicketsCount: state.tickets.filter((t) => t.status !== 'resolved').length,
    lowStockVariants,
    categoryTotals,
    customerDirectory: Array.from(directoryMap.values()),
  };
}

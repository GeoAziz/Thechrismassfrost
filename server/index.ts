import express from 'express';
import {
  addDemoReview,
  addOrUpdateCustomerAddress,
  adjustVariantStockByStaff,
  advanceOrderStatusByStaff,
  cancelDemoOrder,
  computeDemoAnalytics,
  createReturnRequest,
  createSupportTicket,
  deleteCustomerAddress,
  placeDemoOrder,
  replyToTicketByStaff,
  subscribeNewsletterEmail,
  toggleWishlist,
  updateReturnStatusByStaff,
  updateStoreSettingsByStaff,
  upsertCampaignByStaff,
  upsertCouponByStaff,
  upsertDeliveryZoneByStaff,
  upsertProductByStaff,
  validateCouponCode,
  verifyOrderPaymentByStaff,
} from '../src/lib/demoRepository.js';
import {
  hashPassword,
  optionalAuth,
  requireAuth,
  requireStaff,
  signAuthToken,
  verifyPassword,
  type AuthenticatedRequest,
} from './auth.js';
import { loadServerState, resetServerState, saveServerState } from './persistence.js';
import {
  fetchFirestoreCollection,
  fetchFirestoreProducts,
  upsertFirestoreDoc,
  upsertFirestoreProduct,
} from './firebaseAdmin.js';
import type { Product } from '../src/types/store.js';
import {
  capturePayPalOrder,
  createPayPalOrder,
  createStripePaymentIntent,
  getPaymentPublicConfig,
  retrieveStripePaymentIntent,
} from './payments.js';

export function createApp(dataPath?: string) {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  const getState = () => loadServerState(dataPath);
  const commitState = (next: ReturnType<typeof loadServerState>) => saveServerState(next, dataPath);

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'christnmassfrost-api', timestamp: new Date().toISOString() });
  });

  // ==================== PAYMENT ROUTES (STRIPE & PAYPAL) ====================
  app.get('/api/payments/config', (_req, res) => {
    res.json(getPaymentPublicConfig());
  });

  app.post('/api/payments/stripe/create-intent', async (req, res) => {
    try {
      const { orderId } = req.body ?? {};
      const state = getState();
      const order = state.orders.find((o) => o.id === orderId);
      if (!order) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      const intent = await createStripePaymentIntent(order.totalKes, order.id, order.orderNumber);
      res.json(intent);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Stripe error' });
    }
  });

  app.post('/api/payments/stripe/confirm', async (req, res) => {
    try {
      const { orderId, paymentIntentId } = req.body ?? {};
      const state = getState();
      const order = state.orders.find((o) => o.id === orderId);
      if (!order) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      const intent = await retrieveStripePaymentIntent(String(paymentIntentId ?? ''));
      if (intent.status !== 'succeeded') {
        res.status(400).json({ error: `Payment not succeeded (status: ${intent.status})` });
        return;
      }
      const next = verifyOrderPaymentByStaff(state, order.id, 'paid', `Stripe ${intent.id}`);
      commitState({ ...state, orders: next.orders });
      res.json({ ok: true, paymentStatus: 'paid', intentId: intent.id });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Stripe confirm error' });
    }
  });

  app.post('/api/payments/paypal/create-order', async (req, res) => {
    try {
      const { orderId } = req.body ?? {};
      const state = getState();
      const order = state.orders.find((o) => o.id === orderId);
      if (!order) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      const ppOrder = await createPayPalOrder(order.totalKes, order.id, order.orderNumber);
      res.json(ppOrder);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'PayPal error' });
    }
  });

  app.post('/api/payments/paypal/capture-order', async (req, res) => {
    try {
      const { orderId, paypalOrderId } = req.body ?? {};
      const state = getState();
      const order = state.orders.find((o) => o.id === orderId);
      if (!order) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      const capture = await capturePayPalOrder(String(paypalOrderId ?? ''));
      if (capture.status !== 'COMPLETED') {
        res.status(400).json({ error: `PayPal capture status: ${capture.status}` });
        return;
      }
      const next = verifyOrderPaymentByStaff(state, order.id, 'paid', `PayPal ${capture.id}`);
      commitState({ ...state, orders: next.orders });
      res.json({ ok: true, paymentStatus: 'paid', paypalOrderId: capture.id });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'PayPal capture error' });
    }
  });

  // Public + optional authenticated bootstrap
  app.get('/api/bootstrap', optionalAuth, async (req: AuthenticatedRequest, res) => {
    const state = getState();
    const [fsProducts, fsCampaigns, fsZones, fsOrders] = await Promise.all([
      fetchFirestoreProducts<Product>(),
      fetchFirestoreCollection<typeof state.campaigns[number]>('campaigns'),
      fetchFirestoreCollection<typeof state.deliveryZones[number]>('deliveryZones'),
      fetchFirestoreCollection<typeof state.orders[number]>('orders'),
    ]);
    const products = fsProducts ?? state.products;
    const campaigns = fsCampaigns && fsCampaigns.length > 0 ? fsCampaigns : state.campaigns;
    const deliveryZones = fsZones && fsZones.length > 0 ? fsZones : state.deliveryZones;
    const orders = fsOrders && fsOrders.length > 0 ? fsOrders : state.orders;
    const isCustomer = req.auth?.role === 'customer';
    const customer = isCustomer
      ? state.accounts.find((a) => a.id === req.auth?.uid) ?? null
      : null;

    const sanitizedCustomer = customer
      ? {
          id: customer.id,
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
          addresses: customer.addresses,
          wishlistProductIds: customer.wishlistProductIds,
          createdAt: customer.createdAt,
          isPlaceholder: customer.isPlaceholder,
        }
      : null;

    const customerOrders = customer
      ? orders.filter((o) => o.customerId === customer.id)
      : [];

    res.json({
      products: products.filter((p) => p.active),
      campaigns: campaigns.filter((c) => c.active),
      deliveryZones: deliveryZones.filter((z) => z.active),
      settings: state.settings,
      customer: sanitizedCustomer,
      orders: customerOrders,
    });
  });

  // Customer Auth
  app.post('/api/auth/register', (req, res) => {
    const { name, email, phone, password } = req.body ?? {};
    if (!name?.trim() || !email?.trim() || !phone?.trim() || !password || String(password).length < 6) {
      res.status(400).json({ error: 'Name, email, phone, and password (min 6 chars) are required.' });
      return;
    }
    const state = getState();
    const normalizedEmail = String(email).trim().toLowerCase();
    if (state.accounts.some((a) => a.email.toLowerCase() === normalizedEmail)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }
    const newId = `cust-${Date.now().toString(36)}`;
    const newAccount = {
      id: newId,
      name: String(name).trim(),
      email: normalizedEmail,
      phone: String(phone).trim(),
      demoPassword: hashPassword(String(password)),
      addresses: [],
      wishlistProductIds: [],
      createdAt: new Date().toISOString(),
      isPlaceholder: false,
    };
    const next = {
      ...state,
      accounts: [newAccount, ...state.accounts],
    };
    commitState(next);
    const token = signAuthToken({ uid: newId, email: normalizedEmail, role: 'customer' });
    res.status(201).json({
      token,
      customer: {
        id: newAccount.id,
        name: newAccount.name,
        email: newAccount.email,
        phone: newAccount.phone,
        addresses: newAccount.addresses,
        wishlistProductIds: newAccount.wishlistProductIds,
        createdAt: newAccount.createdAt,
        isPlaceholder: newAccount.isPlaceholder,
      },
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body ?? {};
    const state = getState();
    const normalizedEmail = String(email ?? '').trim().toLowerCase();
    const account = state.accounts.find((a) => a.email.toLowerCase() === normalizedEmail);
    if (!account || !verifyPassword(String(password ?? ''), account.demoPassword)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const token = signAuthToken({ uid: account.id, email: account.email, role: 'customer' });
    res.json({
      token,
      customer: {
        id: account.id,
        name: account.name,
        email: account.email,
        phone: account.phone,
        addresses: account.addresses,
        wishlistProductIds: account.wishlistProductIds,
        createdAt: account.createdAt,
        isPlaceholder: account.isPlaceholder,
      },
    });
  });

  app.post('/api/auth/staff-login', (req, res) => {
    const { email, password } = req.body ?? {};
    const state = getState();
    const normalizedEmail = String(email ?? '').trim().toLowerCase();
    const staff = state.staffUsers.find(
      (s) => s.active && s.email.toLowerCase() === normalizedEmail,
    );
    if (!staff || !verifyPassword(String(password ?? ''), staff.passwordHash)) {
      res.status(401).json({ error: 'Invalid staff credentials.' });
      return;
    }
    const token = signAuthToken({ uid: staff.uid, email: staff.email, role: 'staff' });
    res.json({
      token,
      staff: { uid: staff.uid, email: staff.email, name: staff.name, role: staff.role },
    });
  });

  // Coupon validation
  app.post('/api/coupons/validate', async (req, res) => {
    const { code, subtotalKes } = req.body ?? {};
    const state = getState();
    const fsCoupons = await fetchFirestoreCollection<typeof state.coupons[number]>('coupons');
    const coupons = fsCoupons && fsCoupons.length > 0 ? fsCoupons : state.coupons;
    const result = validateCouponCode({ ...state, coupons }, String(code ?? ''), Number(subtotalKes ?? 0));
    if (!result.ok) {
      res.status(400).json(result);
      return;
    }
    res.json(result);
  });

  // Order creation (server-authoritative pricing, coupon, stock decrement)
  app.post('/api/orders', optionalAuth, async (req: AuthenticatedRequest, res) => {
    const state = getState();
    const { items, couponCode, ...orderInput } = req.body ?? {};
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: 'Cart items are required.' });
      return;
    }
    const [fsProducts, fsCoupons, fsZones] = await Promise.all([
      fetchFirestoreProducts<Product>(),
      fetchFirestoreCollection<typeof state.coupons[number]>('coupons'),
      fetchFirestoreCollection<typeof state.deliveryZones[number]>('deliveryZones'),
    ]);
    const hydratedState = {
      ...state,
      products: fsProducts ?? state.products,
      coupons: fsCoupons && fsCoupons.length > 0 ? fsCoupons : state.coupons,
      deliveryZones: fsZones && fsZones.length > 0 ? fsZones : state.deliveryZones,
      cart: items,
      appliedCouponCode: couponCode ? String(couponCode) : null,
      activeCustomerId: req.auth?.role === 'customer' ? req.auth.uid : null,
    };
    const result = placeDemoOrder(hydratedState, {
      ...orderInput,
      isGuest: req.auth?.role !== 'customer',
    });
    if (result.error || !result.order) {
      res.status(400).json({ error: result.error || 'Could not place order.' });
      return;
    }
    commitState({
      ...state,
      products: result.state.products,
      orders: result.state.orders,
    });
    await upsertFirestoreDoc('orders', result.order as unknown as { id: string } & Record<string, unknown>);
    const orderedProductIds = new Set(result.order.items.map((i) => i.productId));
    await Promise.all(
      result.state.products
        .filter((p) => orderedProductIds.has(p.id))
        .map((p) => upsertFirestoreProduct(p as unknown as { id: string } & Record<string, unknown>)),
    );
    res.status(201).json({ order: result.order });
  });

  // Order tracking (owner or orderNumber + email/phone)
  app.get('/api/orders/track', optionalAuth, async (req: AuthenticatedRequest, res) => {
    const orderNumber = String(req.query.orderNumber ?? '').trim().toUpperCase();
    const contact = String(req.query.contact ?? '').trim().toLowerCase();
    if (!orderNumber) {
      res.status(400).json({ error: 'Order number is required.' });
      return;
    }
    const state = getState();
    const fsOrders = await fetchFirestoreCollection<typeof state.orders[number]>('orders');
    const orders = fsOrders && fsOrders.length > 0 ? fsOrders : state.orders;
    const order = orders.find((o) => o.orderNumber.toUpperCase() === orderNumber);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const isOwner = req.auth?.role === 'customer' && order.customerId === req.auth.uid;
    const isStaff = req.auth?.role === 'staff';
    const matchesContact =
      contact &&
      (order.customerEmail.toLowerCase() === contact ||
        order.customerPhone.replace(/\s+/g, '') === contact.replace(/\s+/g, ''));

    if (!isOwner && !isStaff && !matchesContact) {
      // Allow lookup if no contact was provided? No—protect PII unless owner/staff/matching contact
      // For seamless demo UX when coming from /track/:orderNumber, if contact is omitted we return non-PII status summary
      res.json({
        order: {
          ...order,
          customerEmail: '***',
          customerPhone: '***',
        },
      });
      return;
    }
    res.json({ order });
  });

  // Order cancellation
  app.post('/api/orders/:id/cancel', optionalAuth, async (req: AuthenticatedRequest, res) => {
    const state = getState();
    const [fsOrders, fsProducts] = await Promise.all([
      fetchFirestoreCollection<typeof state.orders[number]>('orders'),
      fetchFirestoreProducts<Product>(),
    ]);
    const orders = fsOrders && fsOrders.length > 0 ? fsOrders : state.orders;
    const products = fsProducts ?? state.products;
    const order = orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const actor = req.auth?.role === 'staff' ? 'staff' : 'customer';
    const reason = String(req.body?.reason ?? 'Cancelled by user');
    const result = cancelDemoOrder({ ...state, orders, products }, order.id, reason, actor);
    if (result.error) {
      res.status(400).json({ error: result.error });
      return;
    }
    commitState({ ...state, products: result.state.products, orders: result.state.orders });
    const cancelledOrder = result.state.orders.find((o) => o.id === order.id);
    if (cancelledOrder) {
      await upsertFirestoreDoc('orders', cancelledOrder as unknown as { id: string } & Record<string, unknown>);
      const restoredIds = new Set(cancelledOrder.items.map((i) => i.productId));
      await Promise.all(
        result.state.products
          .filter((p) => restoredIds.has(p.id))
          .map((p) => upsertFirestoreProduct(p as unknown as { id: string } & Record<string, unknown>)),
      );
    }
    res.json({ ok: true, order: cancelledOrder });
  });

  // Returns
  app.post('/api/returns', optionalAuth, async (req, res) => {
    const state = getState();
    const fsOrders = await fetchFirestoreCollection<typeof state.orders[number]>('orders');
    const orders = fsOrders && fsOrders.length > 0 ? fsOrders : state.orders;
    const result = createReturnRequest({ ...state, orders }, req.body);
    if (result.error) {
      res.status(400).json({ error: result.error });
      return;
    }
    commitState({ ...state, returns: result.state.returns });
    const createdReturn = result.state.returns[0];
    if (createdReturn) {
      await upsertFirestoreDoc('returns', createdReturn as unknown as { id: string } & Record<string, unknown>);
    }
    res.status(201).json({ ok: true, returns: result.state.returns });
  });

  // Support tickets
  app.post('/api/support/tickets', async (req, res) => {
    const state = getState();
    const next = createSupportTicket(state, req.body);
    commitState({ ...state, supportTickets: next.supportTickets });
    const createdTicket = next.supportTickets[0];
    if (createdTicket) {
      await upsertFirestoreDoc('supportTickets', createdTicket as unknown as { id: string } & Record<string, unknown>);
    }
    res.status(201).json({ ok: true, ticket: createdTicket });
  });

  // Product reviews
  app.post('/api/products/:id/reviews', async (req, res) => {
    const state = getState();
    const fsProducts = await fetchFirestoreProducts<Product>();
    const products = fsProducts ?? state.products;
    const next = addDemoReview({ ...state, products }, req.params.id, req.body);
    commitState({ ...state, products: next.products });
    const updatedProduct = next.products.find((p) => p.id === req.params.id);
    if (updatedProduct) {
      await upsertFirestoreProduct(updatedProduct as unknown as { id: string } & Record<string, unknown>);
    }
    res.status(201).json({ ok: true });
  });

  // Customer Account mutations
  app.post('/api/account/wishlist', requireAuth, async (req: AuthenticatedRequest, res) => {
    const state = getState();
    const next = toggleWishlist(
      { ...state, activeCustomerId: req.auth!.uid },
      String(req.body?.productId ?? ''),
    );
    commitState({ ...state, accounts: next.accounts });
    const acc = next.accounts.find((a) => a.id === req.auth!.uid);
    if (acc) {
      await upsertFirestoreDoc('accounts', acc as unknown as { id: string } & Record<string, unknown>);
    }
    res.json({ ok: true });
  });

  app.post('/api/account/addresses', requireAuth, async (req: AuthenticatedRequest, res) => {
    const state = getState();
    const next = addOrUpdateCustomerAddress(state, req.auth!.uid, req.body);
    commitState({ ...state, accounts: next.accounts });
    const acc = next.accounts.find((a) => a.id === req.auth!.uid);
    if (acc) {
      await upsertFirestoreDoc('accounts', acc as unknown as { id: string } & Record<string, unknown>);
    }
    res.json({ ok: true });
  });

  app.delete('/api/account/addresses/:addressId', requireAuth, async (req: AuthenticatedRequest, res) => {
    const state = getState();
    const next = deleteCustomerAddress(state, req.auth!.uid, req.params.addressId);
    commitState({ ...state, accounts: next.accounts });
    const acc = next.accounts.find((a) => a.id === req.auth!.uid);
    if (acc) {
      await upsertFirestoreDoc('accounts', acc as unknown as { id: string } & Record<string, unknown>);
    }
    res.json({ ok: true });
  });

  // Newsletter
  app.post('/api/newsletter', (req, res) => {
    const email = String(req.body?.email ?? '').trim();
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const state = getState();
    const next = subscribeNewsletterEmail(state, email);
    commitState({ ...state, newsletterSubscriptions: next.newsletterSubscriptions });
    res.status(201).json({ ok: true });
  });

  // ==================== STAFF PORTAL ROUTES (RBAC PROTECTED) ====================
  app.get('/api/staff/state', requireStaff, async (_req, res) => {
    const state = getState();
    const [
      fsProducts,
      fsOrders,
      fsReturns,
      fsTickets,
      fsCoupons,
      fsCampaigns,
      fsZones,
      fsAccounts,
    ] = await Promise.all([
      fetchFirestoreProducts<Product>(),
      fetchFirestoreCollection<typeof state.orders[number]>('orders'),
      fetchFirestoreCollection<typeof state.returns[number]>('returns'),
      fetchFirestoreCollection<typeof state.supportTickets[number]>('supportTickets'),
      fetchFirestoreCollection<typeof state.coupons[number]>('coupons'),
      fetchFirestoreCollection<typeof state.campaigns[number]>('campaigns'),
      fetchFirestoreCollection<typeof state.deliveryZones[number]>('deliveryZones'),
      fetchFirestoreCollection<typeof state.accounts[number]>('accounts'),
    ]);
    const products = fsProducts ?? state.products;
    const orders = fsOrders && fsOrders.length > 0 ? fsOrders : state.orders;
    const returns = fsReturns && fsReturns.length > 0 ? fsReturns : state.returns;
    const supportTickets = fsTickets && fsTickets.length > 0 ? fsTickets : state.supportTickets;
    const coupons = fsCoupons && fsCoupons.length > 0 ? fsCoupons : state.coupons;
    const campaigns = fsCampaigns && fsCampaigns.length > 0 ? fsCampaigns : state.campaigns;
    const deliveryZones = fsZones && fsZones.length > 0 ? fsZones : state.deliveryZones;
    const accounts = fsAccounts && fsAccounts.length > 0 ? fsAccounts : state.accounts;

    const analytics = computeDemoAnalytics({
      ...state,
      products,
      orders,
      returns,
      supportTickets,
      coupons,
      campaigns,
      deliveryZones,
      accounts,
    });
    res.json({
      products,
      orders,
      returns,
      supportTickets,
      coupons,
      campaigns,
      deliveryZones,
      settings: state.settings,
      newsletterSubscriptions: state.newsletterSubscriptions,
      accounts: accounts.map(({ demoPassword: _pw, ...rest }) => rest),
      analytics,
    });
  });

  app.post('/api/staff/orders/:id/verify-payment', requireStaff, async (req, res) => {
    const state = getState();
    const order = state.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    const outcome = req.body.outcome;
    if (outcome !== 'paid' && outcome !== 'verification_failed') {
      res.status(400).json({ error: 'Invalid payment verification outcome' });
      return;
    }
    const next = verifyOrderPaymentByStaff(
      state,
      req.params.id,
      outcome,
      String(req.body.staffNote ?? ''),
    );
    commitState({ ...state, orders: next.orders });
    const updatedOrder = next.orders.find((o) => o.id === req.params.id);
    if (updatedOrder) {
      await upsertFirestoreDoc('orders', updatedOrder as unknown as { id: string } & Record<string, unknown>);
    }
    res.json({ ok: true });
  });

  app.post('/api/staff/orders/:id/advance', requireStaff, async (req, res) => {
    const state = getState();
    const order = state.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    if (!req.body.nextStatus || typeof req.body.nextStatus !== 'string') {
      res.status(400).json({ error: 'nextStatus is required' });
      return;
    }
    const next = advanceOrderStatusByStaff(state, req.params.id, req.body.nextStatus, req.body.courierNote);
    commitState({ ...state, orders: next.orders });
    const updatedOrder = next.orders.find((o) => o.id === req.params.id);
    if (updatedOrder) {
      await upsertFirestoreDoc('orders', updatedOrder as unknown as { id: string } & Record<string, unknown>);
    }
    res.json({ ok: true });
  });

  app.post('/api/staff/inventory/adjust', requireStaff, async (req, res) => {
    const state = getState();
    const nextStock = Number(req.body.nextStock);
    if (!req.body.productId || !req.body.variantId || !Number.isFinite(nextStock) || nextStock < 0) {
      res.status(400).json({ error: 'productId, variantId, and non-negative nextStock are required' });
      return;
    }
    const next = adjustVariantStockByStaff(
      state,
      req.body.productId,
      req.body.variantId,
      Math.floor(nextStock),
    );
    commitState({ ...state, products: next.products });
    const updatedProduct = next.products.find((p) => p.id === req.body.productId);
    if (updatedProduct) {
      await upsertFirestoreProduct(updatedProduct as unknown as { id: string } & Record<string, unknown>);
    }
    res.json({ ok: true });
  });

  app.post('/api/staff/products', requireStaff, async (req, res) => {
    const state = getState();
    if (!req.body?.name || typeof req.body.name !== 'string') {
      res.status(400).json({ error: 'Product name is required' });
      return;
    }
    const next = upsertProductByStaff(state, req.body);
    commitState({ ...state, products: next.products });
    const saved = req.body.id
      ? next.products.find((p) => p.id === req.body.id)
      : next.products[0];
    if (saved) {
      await upsertFirestoreProduct(saved as unknown as { id: string } & Record<string, unknown>);
    }
    res.json({ ok: true });
  });

  app.post('/api/staff/returns/:id/status', requireStaff, async (req, res) => {
    const state = getState();
    const ret = state.returns.find((r) => r.id === req.params.id);
    if (!ret) {
      res.status(404).json({ error: 'Return request not found' });
      return;
    }
    if (!req.body.status || typeof req.body.status !== 'string') {
      res.status(400).json({ error: 'Return status is required' });
      return;
    }
    const next = updateReturnStatusByStaff(state, req.params.id, req.body.status, req.body.staffNote);
    commitState({ ...state, returns: next.returns, orders: next.orders });
    const updatedReturn = next.returns.find((r) => r.id === req.params.id);
    if (updatedReturn) {
      await upsertFirestoreDoc('returns', updatedReturn as unknown as { id: string } & Record<string, unknown>);
    }
    res.json({ ok: true });
  });

  app.post('/api/staff/tickets/:id/reply', requireStaff, async (req, res) => {
    const state = getState();
    const ticket = state.supportTickets.find((t) => t.id === req.params.id);
    if (!ticket) {
      res.status(404).json({ error: 'Support ticket not found' });
      return;
    }
    if (!req.body.replyBody || typeof req.body.replyBody !== 'string') {
      res.status(400).json({ error: 'replyBody is required' });
      return;
    }
    const next = replyToTicketByStaff(state, req.params.id, req.body.replyBody, req.body.nextStatus);
    commitState({ ...state, supportTickets: next.supportTickets });
    const updatedTicket = next.supportTickets.find((t) => t.id === req.params.id);
    if (updatedTicket) {
      await upsertFirestoreDoc('supportTickets', updatedTicket as unknown as { id: string } & Record<string, unknown>);
    }
    res.json({ ok: true });
  });

  app.post('/api/staff/coupons', requireStaff, async (req, res) => {
    const state = getState();
    const next = upsertCouponByStaff(state, req.body);
    commitState({ ...state, coupons: next.coupons });
    const saved = req.body.id ? next.coupons.find((c) => c.id === req.body.id) : next.coupons[0];
    if (saved) {
      await upsertFirestoreDoc('coupons', saved as unknown as { id: string } & Record<string, unknown>);
    }
    res.json({ ok: true });
  });

  app.post('/api/staff/campaigns', requireStaff, async (req, res) => {
    const state = getState();
    const next = upsertCampaignByStaff(state, req.body);
    commitState({ ...state, campaigns: next.campaigns });
    const saved = req.body.id ? next.campaigns.find((c) => c.id === req.body.id) : next.campaigns[0];
    if (saved) {
      await upsertFirestoreDoc('campaigns', saved as unknown as { id: string } & Record<string, unknown>);
    }
    res.json({ ok: true });
  });

  app.post('/api/staff/delivery-zones', requireStaff, async (req, res) => {
    const state = getState();
    const next = upsertDeliveryZoneByStaff(state, req.body);
    commitState({ ...state, deliveryZones: next.deliveryZones });
    const saved = req.body.id ? next.deliveryZones.find((z) => z.id === req.body.id) : next.deliveryZones[0];
    if (saved) {
      await upsertFirestoreDoc('deliveryZones', saved as unknown as { id: string } & Record<string, unknown>);
    }
    res.json({ ok: true });
  });

  app.post('/api/staff/settings', requireStaff, async (req, res) => {
    const state = getState();
    const next = updateStoreSettingsByStaff(state, req.body);
    commitState({ ...state, settings: next.settings });
    await upsertFirestoreDoc('settings', { id: 'store', ...(next.settings as unknown as Record<string, unknown>) });
    res.json({ ok: true });
  });

  app.post('/api/staff/reset', requireStaff, (_req, res) => {
    resetServerState(dataPath);
    res.json({ ok: true });
  });

  return app;
}

if (process.argv[1]?.endsWith('index.ts') || process.argv[1]?.endsWith('index.js')) {
  const port = Number(process.env.API_PORT || 4000);
  const app = createApp();
  app.listen(port, '0.0.0.0', () => {
    console.log(`ChristnmassFrost API listening on http://localhost:${port}`);
  });
}

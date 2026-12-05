import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addToCart,
  cancelDemoOrder,
  cloneInitialState,
  computeDemoAnalytics,
  createReturnRequest,
  getCartTotals,
  isValidKenyanPhone,
  placeDemoOrder,
  subscribeNewsletterEmail,
  validateCouponCode,
  verifyOrderPaymentByStaff,
} from './demoRepository.ts';

test('validates Kenyan phone numbers', () => {
  assert.equal(isValidKenyanPhone('+254 712 345 678'), true);
  assert.equal(isValidKenyanPhone('0712345678'), true);
  assert.equal(isValidKenyanPhone('0110123456'), true);
  assert.equal(isValidKenyanPhone('12345'), false);
});

test('never marks M-Pesa or COD orders as paid upon checkout submission', () => {
  let state = cloneInitialState();
  const mpesaRes = placeDemoOrder(state, {
    isGuest: true,
    customerName: 'Guest Tester',
    customerEmail: 'guest@thechrismassfrost.example',
    customerPhone: '+254712000111',
    deliveryZoneId: 'zone-nairobi-cbd',
    county: 'Nairobi',
    area: 'Westlands',
    landmark: 'Gate 5',
    paymentMethod: 'mpesa_manual',
    mpesaSubmittedCode: 'UD99TEST1A',
  });
  assert.ok(mpesaRes.order);
  assert.equal(mpesaRes.order.paymentStatus, 'pending_verification');
  assert.equal(mpesaRes.order.status, 'placed');

  // Verify stock decremented on P001-v1 (34 -> 33)
  const earbuds = mpesaRes.state.products.find((p) => p.id === 'P001');
  const v1 = earbuds?.variants.find((v) => v.id === 'P001-v1');
  assert.equal(v1?.stock, 33);

  // Staff verifies M-Pesa manually
  state = verifyOrderPaymentByStaff(mpesaRes.state, mpesaRes.order.id, 'paid', 'Confirmed in demo');
  const verifiedOrder = state.orders.find((o) => o.id === mpesaRes.order?.id);
  assert.equal(verifiedOrder?.paymentStatus, 'paid');
  assert.equal(verifiedOrder?.status, 'confirmed');
});

test('cancelling an order restores inventory stock', () => {
  const initial = cloneInitialState();
  const added = addToCart(initial, 'P005', 'P005-v1', 2);
  const placed = placeDemoOrder(added.state, {
    isGuest: true,
    customerName: 'COD Tester',
    customerEmail: 'cod@thechrismassfrost.example',
    customerPhone: '0722111222',
    deliveryZoneId: 'zone-other',
    county: 'Kisumu',
    area: 'Milimani',
    landmark: 'Main Road',
    paymentMethod: 'cod',
  });
  assert.ok(placed.order);
  assert.equal(placed.order.paymentStatus, 'awaiting_delivery');

  const cancelled = cancelDemoOrder(placed.state, placed.order.id, 'Changed mind', 'customer');
  const skincare = cancelled.state.products.find((p) => p.id === 'P005');
  const v1 = skincare?.variants.find((v) => v.id === 'P005-v1');
  assert.equal(v1?.stock, 29);
});

test('validates POC coupons, returns eligibility, newsletter, and analytics', () => {
  const state = cloneInitialState();
  assert.equal(state.products.length, 22);
  assert.equal(state.deliveryZones.length, 6);

  const validCoupon = validateCouponCode(state, 'FESTIVE10', 3000);
  assert.equal(validCoupon.ok, true);

  const expiredState = {
    ...state,
    coupons: state.coupons.map((coupon) =>
      coupon.code === 'FESTIVE10' ? { ...coupon, expiresAt: '2000-01-01' } : coupon,
    ),
  };
  assert.deepEqual(validateCouponCode(expiredState, 'FESTIVE10', 3000), {
    ok: false,
    error: 'This coupon has expired.',
  });
  const expiredCart = getCartTotals({
    ...expiredState,
    cart: [{ productId: 'P001', variantId: 'P001-v1', quantity: 1 }],
    appliedCouponCode: 'FESTIVE10',
  });
  assert.equal(expiredCart.discountKes, 0);
  assert.equal(expiredCart.couponError, 'This coupon has expired.');

  const minFail = validateCouponCode(state, 'THECHRISMASSFROST500', 2500);
  assert.equal(minFail.ok, false);

  const badReturn = createReturnRequest(state, {
    orderId: 'ord-10482', // status: placed
    itemSummary: 'Wireless Earbuds Pro',
    reason: 'Test',
    conditionNote: 'New',
    refundPreference: 'store_credit_demo',
  });
  assert.ok(badReturn.error);

  const okReturn = createReturnRequest(state, {
    orderId: 'ord-10480', // status: delivered
    itemSummary: 'Skincare Set',
    reason: 'Wrong scent',
    conditionNote: 'Unopened',
    refundPreference: 'store_credit_demo',
  });
  assert.ok(okReturn.returnReq);

  const sub1 = subscribeNewsletterEmail(okReturn.state, 'reader@thechrismassfrost.example');
  assert.equal(sub1.alreadySubscribed, false);
  const sub2 = subscribeNewsletterEmail(sub1.state, 'reader@thechrismassfrost.example');
  assert.equal(sub2.alreadySubscribed, true);

  const analytics = computeDemoAnalytics(sub2.state);
  assert.ok(analytics.gmvKes > 0);
  assert.ok(analytics.pendingVerificationCount >= 1);
  assert.ok(analytics.customerDirectory.length >= 3);
});

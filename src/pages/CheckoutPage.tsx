import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Info } from 'lucide-react';
import { useDemoStore } from '../context/DemoStoreContext';
import { KENYA_COUNTIES } from '../data/seedData';
import { formatKes, getCartTotals } from '../lib/demoRepository';
import type { Order, PaymentMethod } from '../types/store';

function defaultZoneForCounty(county: string, zoneIds: string[]): string {
  if (county === 'Nairobi' && zoneIds.includes('zone-nairobi-suburbs')) {
    return 'zone-nairobi-suburbs';
  }
  if (county === 'Kiambu' && zoneIds.includes('zone-kiambu')) {
    return 'zone-kiambu';
  }
  if (county === 'Mombasa' && zoneIds.includes('zone-mombasa')) {
    return 'zone-mombasa';
  }
  if (zoneIds.includes('zone-upcountry')) {
    return 'zone-upcountry';
  }
  return zoneIds[0] ?? 'zone-nairobi-cbd';
}

export function CheckoutPage() {
  const { state, activeCustomer, submitOrder, signIn, signOut, setDeliveryZone } = useDemoStore();
  const activeZones = state.deliveryZones.filter((z) => z.active);

  const [checkoutMode, setCheckoutMode] = useState<'account' | 'guest'>(
    activeCustomer ? 'account' : 'guest',
  );
  const [customerName, setCustomerName] = useState(activeCustomer?.name ?? '');
  const [customerEmail, setCustomerEmail] = useState(activeCustomer?.email ?? '');
  const [customerPhone, setCustomerPhone] = useState(activeCustomer?.phone ?? '');
  const [county, setCounty] = useState('Nairobi');
  const [deliveryZoneId, setDeliveryZoneId] = useState(state.selectedDeliveryZoneId);
  const [area, setArea] = useState('');
  const [landmark, setLandmark] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [saveAddress, setSaveAddress] = useState(false);
  const [addressLabel, setAddressLabel] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mpesa_manual');
  const [mpesaCode, setMpesaCode] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const [loginEmail, setLoginEmail] = useState('amina.demo@thechrismassfrost.example');
  const [loginPassword, setLoginPassword] = useState('demo-password');
  const [loginError, setLoginError] = useState<string | null>(null);

  useEffect(() => {
    if (activeCustomer) {
      setCheckoutMode('account');
      setCustomerName(activeCustomer.name);
      setCustomerEmail(activeCustomer.email);
      setCustomerPhone(activeCustomer.phone);
      const def =
        activeCustomer.addresses.find((a) => a.isDefault) ?? activeCustomer.addresses[0];
      if (def) {
        setCounty(def.county);
        setArea(def.area);
        setLandmark(def.landmark);
        setCustomerPhone(def.phone);
        setDeliveryZoneId(
          defaultZoneForCounty(
            def.county,
            activeZones.map((z) => z.id),
          ),
        );
      }
    } else {
      setCheckoutMode('guest');
    }
  }, [activeCustomer]);

  const totals = getCartTotals(state, deliveryZoneId);

  const handleCountyChange = (nextCounty: string) => {
    setCounty(nextCounty);
    const suggested = defaultZoneForCounty(
      nextCounty,
      activeZones.map((z) => z.id),
    );
    setDeliveryZoneId(suggested);
    setDeliveryZone(suggested);
  };

  const handleZoneChange = (zoneId: string) => {
    setDeliveryZoneId(zoneId);
    setDeliveryZone(zoneId);
  };

  const handleSelectSavedAddress = (addrId: string) => {
    const found = activeCustomer?.addresses.find((a) => a.id === addrId);
    if (!found) return;
    setCustomerName(found.recipientName);
    setCustomerPhone(found.phone);
    setCounty(found.county);
    setArea(found.area);
    setLandmark(found.landmark);
    const suggested = defaultZoneForCounty(
      found.county,
      activeZones.map((z) => z.id),
    );
    setDeliveryZoneId(suggested);
    setDeliveryZone(suggested);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = await submitOrder({
      isGuest: checkoutMode === 'guest' || !activeCustomer,
      customerName,
      customerEmail,
      customerPhone,
      deliveryZoneId,
      county,
      area,
      landmark,
      deliveryNotes,
      saveAddressToAccount: checkoutMode === 'account' && Boolean(activeCustomer) && saveAddress,
      addressLabel,
      paymentMethod,
      mpesaSubmittedCode: paymentMethod === 'mpesa_manual' ? mpesaCode : undefined,
    });
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setPlacedOrder(res.order);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (placedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-8 py-12 space-y-6">
        <div className="p-6 sm:p-8 bg-white border border-[#e5dfd2] rounded-[10px] space-y-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-7 h-7 text-[#526b55] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#677068]">
                Simulated Demo Confirmation · Payment Not Auto-Paid
              </p>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#173f35]">
                Order <span className="font-mono">{placedOrder.orderNumber}</span> recorded
              </h1>
              <p className="text-sm text-[#4a554e] leading-relaxed">
                {placedOrder.paymentMethod === 'mpesa_manual'
                  ? 'Payment Status: Pending Manual Verification. In this demo, M-Pesa orders remain unpaid until manually verified in the Staff Desk (/staff/orders).'
                  : 'Payment Status: Cash on Delivery (Awaiting Delivery). Staff mark COD collected once delivered.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#f0ede6] text-sm">
            <div>
              <span className="block text-xs text-[#677068]">Customer</span>
              <span className="font-semibold text-[#173f35]">
                {placedOrder.customerName} ({placedOrder.isGuest ? 'Guest' : 'Account'})
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#677068]">Zone &amp; Destination</span>
              <span className="font-semibold text-[#173f35]">
                {placedOrder.deliveryZone} · {placedOrder.shippingAddress.area}
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#677068]">Order Total</span>
              <span className="font-bold text-[#173f35] tabular-nums">
                {formatKes(placedOrder.totalKes)}
              </span>
            </div>
          </div>

          <div className="pt-4 flex flex-wrap items-center gap-3">
            <Link
              to={`/track/${placedOrder.orderNumber}`}
              className="px-5 py-2.5 bg-[#173f35] text-white text-sm font-semibold rounded-[6px] hover:bg-[#3a3631]"
            >
              Track Order {placedOrder.orderNumber}
            </Link>
            <Link
              to="/shop"
              className="px-4 py-2.5 text-sm font-semibold border border-[#dedad2] bg-white rounded-[6px] hover:bg-[#f5f1e8]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8 space-y-6">
      <div className="border-b border-[#e5dfd2] pb-5 space-y-2">
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#173f35] hover:text-[#b89555]"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Shopping Cart</span>
        </Link>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#173f35]">
          TheChrismassFrost Demo Checkout
        </h1>
        <p className="text-xs text-[#677068]">
          Simulated checkout only · No live M-Pesa STK push or automated payment capture
        </p>

        {/* Visual Step Strip */}
        <div className="grid grid-cols-3 gap-2 pt-2 text-[11px] font-semibold">
          <div className="px-3 py-2 rounded-[6px] bg-[#173f35] text-white text-center">
            1. Details
          </div>
          <div className="px-3 py-2 rounded-[6px] bg-[#f5f1e8] text-[#173f35] border border-[#e5dfd2] text-center">
            2. Delivery Zone
          </div>
          <div className="px-3 py-2 rounded-[6px] bg-[#f5f1e8] text-[#173f35] border border-[#e5dfd2] text-center">
            3. Payment (Demo)
          </div>
        </div>
      </div>

      {totals.items.length === 0 ? (
        <div className="p-10 bg-white border border-[#e5dfd2] rounded-[9px] text-center space-y-4">
          <p className="text-base font-semibold text-[#173f35]">
            Your shopping cart is empty. Add items before checking out.
          </p>
          <Link
            to="/shop"
            className="inline-block px-5 py-2.5 bg-[#173f35] text-white text-sm font-semibold rounded-[6px]"
          >
            Browse Catalog
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Checkout Identity */}
            <div className="p-5 bg-white border border-[#e5dfd2] rounded-[9px] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#173f35]">1. Checkout Identity</span>
                <div className="inline-flex p-1 bg-[#f5f1e8] rounded-[6px]">
                  <button
                    type="button"
                    onClick={() => setCheckoutMode('guest')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-[4px] cursor-pointer ${
                      checkoutMode === 'guest'
                        ? 'bg-white text-[#173f35] shadow-sm'
                        : 'text-[#677068]'
                    }`}
                  >
                    Guest Checkout
                  </button>
                  <button
                    type="button"
                    onClick={() => setCheckoutMode('account')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-[4px] cursor-pointer ${
                      checkoutMode === 'account'
                        ? 'bg-white text-[#173f35] shadow-sm'
                        : 'text-[#677068]'
                    }`}
                  >
                    Demo Account
                  </button>
                </div>
              </div>

              {checkoutMode === 'account' && !activeCustomer && (
                <div className="p-3.5 bg-[#f5f1e8] border border-[#e5dfd2] rounded-[6px] space-y-2.5">
                  <p className="text-xs text-[#4a554e]">
                    Simulated sign-in (local demo only). Pre-seeded:{' '}
                    <span className="font-mono">amina.demo@thechrismassfrost.example</span> /{' '}
                    <span className="font-mono">demo-password</span>
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="Email"
                      aria-label="Demo sign-in email"
                      className="px-3 py-2 text-xs bg-white border border-[#dedad2] rounded-[6px]"
                    />
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Password"
                      aria-label="Sign-in password"
                      className="px-3 py-2 text-xs bg-white border border-[#dedad2] rounded-[6px]"
                    />
                  </div>
                  {loginError && <p className="text-xs text-[#762d3d]">{loginError}</p>}
                  <button
                    type="button"
                    onClick={async () => setLoginError(await signIn(loginEmail, loginPassword))}
                    className="px-3.5 py-1.5 text-xs font-semibold bg-[#173f35] text-white rounded-[6px] cursor-pointer"
                  >
                    Sign In
                  </button>
                </div>
              )}

              {checkoutMode === 'account' && activeCustomer && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4a554e]">
                  <span>
                    Signed in as <strong>{activeCustomer.name}</strong> ({activeCustomer.email})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      signOut();
                      setCheckoutMode('guest');
                    }}
                    className="text-[#173f35] font-semibold underline cursor-pointer"
                  >
                    Sign out / switch to guest
                  </button>
                </div>
              )}

              {checkoutMode === 'account' &&
                activeCustomer &&
                activeCustomer.addresses.length > 0 && (
                  <div className="pt-2 space-y-1.5">
                    <span className="block text-xs text-[#677068]">
                      Use a saved demo address:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {activeCustomer.addresses.map((addr) => (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => handleSelectSavedAddress(addr.id)}
                          className="px-3 py-1.5 text-xs border border-[#dedad2] bg-[#f5f1e8] rounded-[6px] hover:bg-[#eee9df] cursor-pointer"
                        >
                          {addr.label} ({addr.county})
                        </button>
                      ))}
                    </div>
                  </div>
                )}
            </div>

            {/* Step 2: Kenyan Delivery Zone & Address */}
            <div className="p-5 bg-white border border-[#e5dfd2] rounded-[9px] space-y-4">
              <div>
                <h2 className="text-base font-bold text-[#173f35]">2. Kenyan Delivery Details</h2>
                <p className="mt-1 text-xs text-[#677068]">
                  Zone fees and delivery timings are demo estimates, not verified promises.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="chk-name" className="block text-xs text-[#4a554e] mb-1">
                    Full Name
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Amina Wanjiku"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
                  />
                </div>
                <div>
                  <label htmlFor="chk-email" className="block text-xs text-[#4a554e] mb-1">
                    Email (for tracking lookup)
                  </label>
                  <input
                    id="chk-email"
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
                  />
                </div>
                <div>
                  <label htmlFor="chk-phone" className="block text-xs text-[#4a554e] mb-1">
                    Kenyan Phone (+254 / 07XX)
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+254 712 345 678"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
                  />
                </div>
                <div>
                  <label htmlFor="chk-county" className="block text-xs text-[#4a554e] mb-1">
                    County
                  </label>
                  <select
                    id="chk-county"
                    value={county}
                    onChange={(e) => handleCountyChange(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
                  >
                    {KENYA_COUNTIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="chk-zone" className="block text-xs text-[#4a554e] mb-1">
                  Demo Delivery Zone / Pickup Option
                </label>
                <select
                  id="chk-zone"
                  value={deliveryZoneId}
                  onChange={(e) => handleZoneChange(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
                >
                  {activeZones.map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.name} — {zone.feeKes === 0 ? 'Free' : formatKes(zone.feeKes)} (
                      {zone.estimatedDays})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="chk-area" className="block text-xs text-[#4a554e] mb-1">
                  Estate / Town / Road
                </label>
                <input
                  id="chk-area"
                  type="text"
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="e.g. Kilimani, Argwings Kodhek Rd"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
                />
              </div>

              <div>
                <label htmlFor="chk-landmark" className="block text-xs text-[#4a554e] mb-1">
                  Building / Gate / Nearest Landmark
                </label>
                <input
                  id="chk-landmark"
                  type="text"
                  required
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="e.g. Near Yaya Centre, Gate 14B (Placeholder)"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
                />
              </div>

              <div>
                <label htmlFor="chk-notes" className="block text-xs text-[#4a554e] mb-1">
                  Delivery Notes (Optional)
                </label>
                <input
                  id="chk-notes"
                  type="text"
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  placeholder="Preferred delivery window or gate instructions"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
                />
              </div>

              {checkoutMode === 'account' && activeCustomer && (
                <div className="pt-1 space-y-2">
                  <label className="inline-flex items-center gap-2 text-xs text-[#173f35] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={saveAddress}
                      onChange={(e) => setSaveAddress(e.target.checked)}
                      className="accent-[#173f35]"
                    />
                    <span>Save this address to my demo account</span>
                  </label>
                  {saveAddress && (
                    <input
                      type="text"
                      value={addressLabel}
                      onChange={(e) => setAddressLabel(e.target.value)}
                      placeholder="Address label (e.g. Home, Office)"
                      className="w-full px-3 py-2 text-xs bg-white border border-[#dedad2] rounded-[6px]"
                    />
                  )}
                </div>
              )}
            </div>

            {/* Step 3: Demo-Only Payment */}
            <div className="p-5 bg-white border border-[#e5dfd2] rounded-[9px] space-y-4">
              <div>
                <h2 className="text-base font-bold text-[#173f35]">
                  3. Demo Payment Method (Simulated)
                </h2>
                <p className="text-xs text-[#677068] mt-0.5">
                  Orders remain unpaid until manually verified in the Staff Desk (/staff/orders).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  className={`p-3.5 rounded-[7px] border cursor-pointer space-y-1 ${
                    paymentMethod === 'mpesa_manual'
                      ? 'border-[#173f35] bg-[#f5f1e8]'
                      : 'border-[#dedad2]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'mpesa_manual'}
                      onChange={() => setPaymentMethod('mpesa_manual')}
                      className="accent-[#173f35]"
                    />
                    <span className="text-sm font-semibold text-[#173f35]">
                      Manual M-Pesa Paybill
                    </span>
                  </div>
                  <p className="text-xs text-[#677068] pl-5">
                    Submit simulated M-Pesa confirmation code for staff verification.
                  </p>
                </label>

                <label
                  className={`p-3.5 rounded-[7px] border cursor-pointer space-y-1 ${
                    paymentMethod === 'cod'
                      ? 'border-[#173f35] bg-[#f5f1e8]'
                      : 'border-[#dedad2]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="accent-[#173f35]"
                    />
                    <span className="text-sm font-semibold text-[#173f35]">
                      Cash on Delivery (COD)
                    </span>
                  </div>
                  <p className="text-xs text-[#677068] pl-5">
                    Pay courier on arrival (recorded as awaiting delivery).
                  </p>
                </label>

                <label
                  className={`p-3.5 rounded-[7px] border cursor-pointer space-y-1 ${
                    paymentMethod === 'stripe'
                      ? 'border-[#173f35] bg-[#f5f1e8]'
                      : 'border-[#dedad2]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'stripe'}
                      onChange={() => setPaymentMethod('stripe')}
                      className="accent-[#173f35]"
                    />
                    <span className="text-sm font-semibold text-[#173f35]">
                      Card (Stripe)
                    </span>
                  </div>
                  <p className="text-xs text-[#677068] pl-5">
                    Pay securely by debit or credit card via Stripe.
                  </p>
                </label>

                <label
                  className={`p-3.5 rounded-[7px] border cursor-pointer space-y-1 ${
                    paymentMethod === 'paypal'
                      ? 'border-[#173f35] bg-[#f5f1e8]'
                      : 'border-[#dedad2]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'paypal'}
                      onChange={() => setPaymentMethod('paypal')}
                      className="accent-[#173f35]"
                    />
                    <span className="text-sm font-semibold text-[#173f35]">
                      PayPal
                    </span>
                  </div>
                  <p className="text-xs text-[#677068] pl-5">
                    Checkout with your PayPal balance or linked card.
                  </p>
                </label>
              </div>

              {paymentMethod === 'mpesa_manual' && (
                <div className="p-3.5 bg-[#f5f1e8] border border-[#e5dfd2] rounded-[7px] space-y-2.5 text-xs">
                  <div className="flex items-start gap-2 text-[#4a554e]">
                    <Info className="w-4 h-4 shrink-0 text-[#526b55] mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#173f35]">
                        Placeholder Paybill: {state.settings.placeholderPaybill} · Account:{' '}
                        {state.settings.placeholderAccountName}
                      </p>
                      <p>
                        Do not send real funds. Enter any sample code below (optional) to simulate
                        manual verification workflow.
                      </p>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={mpesaCode}
                    onChange={(e) => setMpesaCode(e.target.value)}
                    placeholder="Simulated M-Pesa Ref (e.g. UD48DEMO1K)"
                    aria-label="Simulated M-Pesa confirmation code"
                    className="w-full px-3 py-2 text-sm font-mono uppercase bg-white border border-[#dedad2] rounded-[6px]"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Sticky Order Summary */}
          <div className="lg:col-span-5">
            <div className="p-6 bg-white border border-[#e5dfd2] rounded-[9px] space-y-4 lg:sticky lg:top-28">
              <h2 className="text-base font-bold text-[#173f35]">Order Summary</h2>

              <ul className="divide-y divide-[#f0ede6] text-sm">
                {totals.items.map((item) => (
                  <li
                    key={`${item.product.id}-${item.variant.id}`}
                    className="py-2.5 flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-[#173f35]">{item.product.name}</p>
                      <p className="text-xs text-[#677068]">
                        {item.variant.label} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-semibold tabular-nums text-[#173f35]">
                      {formatKes(item.lineTotalKes)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="pt-3 border-t border-[#e5dfd2] space-y-1.5 text-sm">
                <div className="flex justify-between text-[#677068]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatKes(totals.subtotalKes)}</span>
                </div>
                {totals.discountKes > 0 && (
                  <div className="flex justify-between text-[#47724a]">
                    <span>Coupon ({totals.validCoupon?.code})</span>
                    <span className="tabular-nums">−{formatKes(totals.discountKes)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#677068]">
                  <span>Delivery ({totals.selectedZone?.name ?? county})</span>
                  <span className="tabular-nums">
                    {totals.deliveryFeeKes === 0 ? 'Free' : formatKes(totals.deliveryFeeKes)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#173f35] pt-2 border-t border-[#f0ede6]">
                  <span>Total Due</span>
                  <span className="tabular-nums">{formatKes(totals.totalKes)}</span>
                </div>
              </div>

              {errorMsg && (
                <p className="p-3 text-xs text-[#762d3d] bg-[#f9e9e7] rounded-[6px]">{errorMsg}</p>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-[#173f35] text-white text-sm font-semibold rounded-[6px] hover:bg-[#3a3631] cursor-pointer"
              >
                Place Demo Order
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}

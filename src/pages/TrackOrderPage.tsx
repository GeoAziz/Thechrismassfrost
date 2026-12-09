import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, Search } from 'lucide-react';
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  ReturnStatusBadge,
} from '../components/StatusLabel';
import { useDemoStore } from '../context/DemoStoreContext';
import { formatKes, formatShortDate } from '../lib/demoRepository';
import type { OrderStatus } from '../types/store';

const FULFILLMENT_STAGES: Array<{ key: OrderStatus; label: string }> = [
  { key: 'placed', label: 'Placed' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'packed', label: 'Packed' },
  { key: 'dispatched', label: 'Dispatched' },
  { key: 'delivered', label: 'Delivered' },
];

export function TrackOrderPage() {
  const { orderNumber: routeOrderNumber } = useParams<{ orderNumber?: string }>();
  const navigate = useNavigate();
  const { state, cancelOrder, submitReturn } = useDemoStore();

  const defaultTarget = routeOrderNumber ?? state.orders[0]?.orderNumber ?? 'NV-10482';
  const [orderQuery, setOrderQuery] = useState(defaultTarget);
  const [contactQuery, setContactQuery] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(() => {
    const match = state.orders.find(
      (o) => o.orderNumber.toUpperCase() === defaultTarget.toUpperCase(),
    );
    return match?.id ?? state.orders[0]?.id ?? null;
  });
  const [lookupError, setLookupError] = useState<string | null>(null);

  const [cancelReason, setCancelReason] = useState('');
  const [showCancelForm, setShowCancelForm] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const [showReturnForm, setShowReturnForm] = useState(false);
  const [returnItemSummary, setReturnItemSummary] = useState('');
  const [returnReason, setReturnReason] = useState('');
  const [returnCondition, setReturnCondition] = useState('');
  const [refundPref, setRefundPref] = useState<'mpesa_manual_refund' | 'store_credit_demo'>(
    'mpesa_manual_refund',
  );

  useEffect(() => {
    if (!routeOrderNumber) return;
    setOrderQuery(routeOrderNumber);
    const match = state.orders.find(
      (o) => o.orderNumber.toUpperCase() === routeOrderNumber.toUpperCase(),
    );
    if (match) {
      setSelectedOrderId(match.id);
      setLookupError(null);
    } else {
      setLookupError(`No demo order found for ${routeOrderNumber}.`);
    }
  }, [routeOrderNumber, state.orders]);

  const liveOrder = state.orders.find((o) => o.id === selectedOrderId) ?? null;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setActionMessage(null);
    const num = orderQuery.trim().toUpperCase();
    const contact = contactQuery.trim().toLowerCase();
    const match = state.orders.find((o) => {
      if (o.orderNumber.toUpperCase() !== num) return false;
      if (!contact) return true;
      return (
        o.customerEmail.toLowerCase() === contact ||
        o.customerPhone.replace(/\s+/g, '').includes(contact.replace(/\s+/g, ''))
      );
    });
    if (!match) {
      setLookupError(
        'No demo order matched that reference (check Order Number and optional email/phone).',
      );
      return;
    }
    setLookupError(null);
    setSelectedOrderId(match.id);
    setShowCancelForm(false);
    setShowReturnForm(false);
    navigate(`/track/${match.orderNumber}`);
  };

  const orderReturns = liveOrder
    ? state.returns.filter((r) => r.orderId === liveOrder.id)
    : [];

  const stageIndex = liveOrder
    ? FULFILLMENT_STAGES.findIndex((s) => s.key === liveOrder.status)
    : -1;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8 space-y-8">
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9b7752]">
          Guest &amp; Account Order Lookup · Local Demo State
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#173f35]">
          Track, Cancel &amp; Return Orders
        </h1>
        <p className="text-sm text-[#677068] max-w-2xl">
          Look up any guest or signed-in demo order by shareable reference URL or search below.
        </p>
      </div>

      {/* Lookup Form */}
      <div className="p-5 bg-white border border-[#e5dfd2] rounded-[9px] space-y-4">
        <form onSubmit={handleLookup} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-5">
            <label htmlFor="track-order-num" className="block text-xs text-[#4a554e] mb-1">
              Order Number
            </label>
            <input
              id="track-order-num"
              type="text"
              required
              value={orderQuery}
              onChange={(e) => setOrderQuery(e.target.value)}
              placeholder="NV-10482"
              className="w-full px-3 py-2 text-sm font-mono uppercase bg-white border border-[#dedad2] rounded-[6px]"
            />
          </div>
          <div className="sm:col-span-5">
            <label htmlFor="track-contact" className="block text-xs text-[#4a554e] mb-1">
              Email or Phone (Optional in Demo)
            </label>
            <input
              id="track-contact"
              type="text"
              value={contactQuery}
              onChange={(e) => setContactQuery(e.target.value)}
              placeholder="amina.demo@thechrismassfrost.example"
              className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
            />
          </div>
          <div className="sm:col-span-2 flex items-end">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#173f35] text-white text-sm font-semibold rounded-[6px] hover:bg-[#3a3631] cursor-pointer"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Find</span>
            </button>
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-[#677068]">Quick sample orders:</span>
          {state.orders.slice(0, 6).map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => {
                setOrderQuery(o.orderNumber);
                setContactQuery('');
                setSelectedOrderId(o.id);
                setLookupError(null);
                setActionMessage(null);
                navigate(`/track/${o.orderNumber}`);
              }}
              className={`px-2.5 py-1 font-mono rounded-[5px] border cursor-pointer ${
                liveOrder?.id === o.id
                  ? 'border-[#173f35] bg-[#173f35] text-white'
                  : 'border-[#dedad2] bg-[#f5f1e8] text-[#4a554e] hover:bg-[#eee9df]'
              }`}
            >
              {o.orderNumber}
            </button>
          ))}
        </div>

        {lookupError && <p className="text-xs text-[#762d3d]">{lookupError}</p>}
      </div>

      {liveOrder && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            <div className="p-6 bg-white border border-[#e5dfd2] rounded-[9px] space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#f0ede6] pb-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#677068]">
                    <span>{liveOrder.isGuest ? 'Guest Checkout' : 'Account Order'}</span>
                    <span aria-hidden="true">·</span>
                    <span>Placed {formatShortDate(liveOrder.createdAt)}</span>
                  </div>
                  <h2 className="text-2xl font-bold font-mono text-[#173f35] mt-1">
                    {liveOrder.orderNumber}
                  </h2>
                </div>

                <div className="flex flex-col sm:items-end gap-1.5">
                  <OrderStatusBadge status={liveOrder.status} />
                  <PaymentStatusBadge status={liveOrder.paymentStatus} />
                </div>
              </div>

              {/* 5-Stage Progress Stepper */}
              {liveOrder.status !== 'cancelled' && (
                <div className="grid grid-cols-5 gap-1.5 pt-1">
                  {FULFILLMENT_STAGES.map((stage, idx) => {
                    const completed = stageIndex >= idx;
                    return (
                      <div key={stage.key} className="space-y-1.5 text-center">
                        <div
                          className={`mx-auto w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${
                            completed
                              ? 'bg-[#526b55] text-white'
                              : 'bg-[#f5f1e8] text-[#9a948c] border border-[#e5dfd2]'
                          }`}
                        >
                          {completed ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : idx + 1}
                        </div>
                        <p
                          className={`text-[11px] font-medium ${
                            completed ? 'text-[#173f35]' : 'text-[#9a948c]'
                          }`}
                        >
                          {stage.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {liveOrder.mpesaSubmittedCode && (
                <div className="p-3 bg-[#f5f1e8] border border-[#e5dfd2] rounded-[6px] text-xs text-[#4a554e]">
                  Submitted M-Pesa Code:{' '}
                  <strong className="font-mono text-[#173f35]">
                    {liveOrder.mpesaSubmittedCode}
                  </strong>
                  {liveOrder.mpesaVerifiedByStaff && (
                    <span> · Verified by {liveOrder.mpesaVerifiedByStaff}</span>
                  )}
                </div>
              )}

              {liveOrder.courierNote && (
                <p className="text-xs text-[#4a554e]">
                  Courier Note: <span className="font-semibold">{liveOrder.courierNote}</span>
                </p>
              )}

              <div className="space-y-3">
                <h3 className="text-sm font-bold text-[#173f35]">Order Timeline</h3>
                <ol className="space-y-3 border-l border-[#dedad2] ml-2 pl-4">
                  {liveOrder.timeline.map((event) => (
                    <li key={event.id} className="space-y-0.5">
                      <p className="text-sm font-semibold text-[#173f35]">{event.label}</p>
                      {event.note && <p className="text-xs text-[#677068]">{event.note}</p>}
                      <p className="text-[11px] text-[#9a948c]">
                        {formatShortDate(event.timestamp)} · {event.actor}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>

              {actionMessage && (
                <p className="p-3 text-xs bg-[#e9f2e8] text-[#47724a] font-medium rounded-[6px]">
                  {actionMessage}
                </p>
              )}

              <div className="pt-4 border-t border-[#f0ede6] flex flex-wrap gap-3">
                {liveOrder.status !== 'dispatched' &&
                  liveOrder.status !== 'delivered' &&
                  liveOrder.status !== 'cancelled' && (
                    <button
                      type="button"
                      onClick={() => setShowCancelForm((v) => !v)}
                      className="px-4 py-2 text-xs font-semibold text-[#762d3d] border border-[#762d3d]/35 rounded-[6px] hover:bg-[#f9e9e7] cursor-pointer"
                    >
                      Cancel Order
                    </button>
                  )}

                {liveOrder.status === 'delivered' && (
                  <button
                    type="button"
                    onClick={() => {
                      setReturnItemSummary(
                        liveOrder.items.map((i) => `${i.productName} (${i.variantLabel})`).join(', '),
                      );
                      setShowReturnForm((v) => !v);
                    }}
                    className="px-4 py-2 text-xs font-semibold text-[#173f35] border border-[#173f35] rounded-[6px] hover:bg-[#f5f1e8] cursor-pointer"
                  >
                    Request Return
                  </button>
                )}
              </div>

              {showCancelForm && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const err = cancelOrder(liveOrder.id, cancelReason, 'customer');
                    if (err) {
                      setActionMessage(err);
                    } else {
                      setShowCancelForm(false);
                      setCancelReason('');
                      setActionMessage('Order cancelled and demo stock restored.');
                    }
                  }}
                  className="p-4 bg-[#f5f1e8] border border-[#e5dfd2] rounded-[7px] space-y-3"
                >
                  <label htmlFor="cancel-reason" className="block text-xs font-semibold text-[#173f35]">
                    Cancellation Reason
                  </label>
                  <input
                    id="cancel-reason"
                    type="text"
                    required
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder="e.g. Changed delivery plan"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold bg-[#762d3d] text-white rounded-[6px] cursor-pointer"
                    >
                      Confirm Cancellation
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCancelForm(false)}
                      className="px-4 py-2 text-xs font-semibold border border-[#dedad2] bg-white rounded-[6px] cursor-pointer"
                    >
                      Keep Order
                    </button>
                  </div>
                </form>
              )}

              {showReturnForm && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const err = submitReturn({
                      orderId: liveOrder.id,
                      itemSummary: returnItemSummary,
                      reason: returnReason,
                      conditionNote: returnCondition,
                      refundPreference: refundPref,
                    });
                    if (err) {
                      setActionMessage(err);
                    } else {
                      setShowReturnForm(false);
                      setReturnReason('');
                      setReturnCondition('');
                      setActionMessage('Demo return request submitted for staff review.');
                    }
                  }}
                  className="p-4 bg-[#f5f1e8] border border-[#e5dfd2] rounded-[7px] space-y-3"
                >
                  <h4 className="text-xs font-bold text-[#173f35]">Submit Return Request</h4>
                  <input
                    type="text"
                    required
                    value={returnItemSummary}
                    onChange={(e) => setReturnItemSummary(e.target.value)}
                    placeholder="Items to return"
                    aria-label="Items to return"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
                  />
                  <input
                    type="text"
                    required
                    value={returnReason}
                    onChange={(e) => setReturnReason(e.target.value)}
                    placeholder="Reason for return"
                    aria-label="Reason for return"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
                  />
                  <input
                    type="text"
                    required
                    value={returnCondition}
                    onChange={(e) => setReturnCondition(e.target.value)}
                    placeholder="Item condition (e.g. Unopened packaging)"
                    aria-label="Item condition"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
                  />
                  <select
                    value={refundPref}
                    onChange={(e) => setRefundPref(e.target.value as typeof refundPref)}
                    aria-label="Refund preference"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
                  >
                    <option value="mpesa_manual_refund">Manual M-Pesa Refund (Demo)</option>
                    <option value="store_credit_demo">Store Credit / Exchange (Demo)</option>
                  </select>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold bg-[#173f35] text-white rounded-[6px] cursor-pointer"
                  >
                    Submit Return Request
                  </button>
                </form>
              )}
            </div>

            {orderReturns.length > 0 && (
              <div className="p-5 bg-white border border-[#e5dfd2] rounded-[9px] space-y-3">
                <h3 className="text-sm font-bold text-[#173f35]">
                  Return Requests for {liveOrder.orderNumber}
                </h3>
                <ul className="space-y-2.5 text-sm">
                  {orderReturns.map((ret) => (
                    <li key={ret.id} className="p-3 bg-[#f5f1e8] rounded-[7px] border border-[#e5dfd2]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#173f35]">{ret.itemSummary}</span>
                        <ReturnStatusBadge status={ret.status} />
                      </div>
                      <p className="text-xs text-[#677068] mt-1">Reason: {ret.reason}</p>
                      {ret.staffNote && (
                        <p className="text-xs text-[#47724a] mt-1 font-medium">
                          Staff Note: {ret.staffNote}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Receipt */}
          <div className="lg:col-span-5">
            <div className="p-6 bg-white border border-[#e5dfd2] rounded-[9px] space-y-4">
              <h3 className="text-sm font-bold text-[#173f35]">Receipt &amp; Shipping</h3>
              <div className="text-xs text-[#4a554e] space-y-1">
                <p className="font-semibold text-[#173f35]">{liveOrder.customerName}</p>
                <p>
                  {liveOrder.customerEmail} · {liveOrder.customerPhone}
                </p>
                <p>
                  {liveOrder.deliveryZone} · {liveOrder.shippingAddress.area},{' '}
                  {liveOrder.shippingAddress.county}
                </p>
                <p>{liveOrder.shippingAddress.landmark}</p>
              </div>

              <ul className="divide-y divide-[#f0ede6] text-sm pt-2 border-t border-[#e5dfd2]">
                {liveOrder.items.map((item) => (
                  <li
                    key={`${item.sku}-${item.variantId}`}
                    className="py-2.5 flex justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-[#173f35]">{item.productName}</p>
                      <p className="text-xs text-[#677068]">
                        {item.variantLabel} × {item.quantity}
                      </p>
                    </div>
                    <span className="tabular-nums font-semibold">{formatKes(item.lineTotalKes)}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-3 border-t border-[#e5dfd2] space-y-1.5 text-sm">
                <div className="flex justify-between text-[#677068]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatKes(liveOrder.subtotalKes)}</span>
                </div>
                {liveOrder.discountKes > 0 && (
                  <div className="flex justify-between text-[#47724a]">
                    <span>Discount ({liveOrder.couponCode})</span>
                    <span className="tabular-nums">−{formatKes(liveOrder.discountKes)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#677068]">
                  <span>Delivery</span>
                  <span className="tabular-nums">
                    {liveOrder.deliveryFeeKes === 0 ? 'Free' : formatKes(liveOrder.deliveryFeeKes)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#173f35] pt-2 border-t border-[#f0ede6]">
                  <span>Total</span>
                  <span className="tabular-nums">{formatKes(liveOrder.totalKes)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

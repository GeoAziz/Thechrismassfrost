import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { ProductArtwork } from '../components/ProductArtwork';
import { useDemoStore } from '../context/DemoStoreContext';
import { formatKes, getCartTotals, validateCouponCode } from '../lib/demoRepository';

export function CartPage() {
  const { state, updateBagQty, applyCoupon, setDeliveryZone } = useDemoStore();
  const [couponInput, setCouponInput] = useState(state.appliedCouponCode ?? '');
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);

  useEffect(() => {
    setCouponInput(state.appliedCouponCode ?? '');
  }, [state.appliedCouponCode]);

  const activeZones = state.deliveryZones.filter((z) => z.active);
  const totals = getCartTotals(state, state.selectedDeliveryZoneId);
  const netSubtotal = Math.max(0, totals.subtotalKes - totals.discountKes);
  const threshold = state.settings.freeDeliveryThresholdKes;
  const remainingForFree = Math.max(0, threshold - netSubtotal);
  const progressPct =
    threshold > 0 ? Math.min(100, Math.round((netSubtotal / threshold) * 100)) : 100;
  const totalItemCount = totals.items.reduce((s, i) => s + i.quantity, 0);

  const handleCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateCouponCode(state, couponInput, totals.subtotalKes);
    if (!res.ok) {
      setCouponFeedback(res.error);
      return;
    }
    setCouponFeedback(null);
    applyCoupon(res.coupon.code);
  };

  return (
    <div>
      {/* Editorial Header */}
      <section className="bg-[#f5f1e8] px-6 py-10 text-center border-b border-[#e5dfd2]">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b89555]">
          Your Selection
        </span>
        <h1 className="font-serif font-normal text-[clamp(34px,4.5vw,52px)] leading-[1.06] text-[#173f35] mt-2">
          Shopping Bag ({totalItemCount})
        </h1>
      </section>

      <div className="max-w-[1280px] mx-auto px-5 sm:px-7 py-8 pb-16 space-y-6">
        <Link
          to="/shop"
          className="inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#173f35] hover:text-[#762d3d]"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Continue shopping
        </Link>

        {totals.items.length === 0 ? (
          <div className="p-14 bg-[#f5f1e8] border border-[#e5dfd2] rounded text-center space-y-4">
            <ShoppingBag className="w-9 h-9 text-[#b89555] mx-auto" aria-hidden="true" />
            <div className="space-y-1.5">
              <h2 className="font-serif text-3xl text-[#173f35]">Your shopping bag is empty</h2>
              <p className="text-sm text-[#677068] max-w-md mx-auto">
                Explore TheChrismassFrost festive catalog to add gifts, hampers, and home pieces.
              </p>
            </div>
            <Link
              to="/shop"
              className="inline-flex min-h-11 items-center gap-2 px-6 rounded bg-[#173f35] text-white text-xs font-semibold uppercase tracking-[0.1em] hover:bg-[#244e42] transition-colors"
            >
              Explore catalog
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_0.85fr] gap-8 items-start">
            {/* Cart Line Items */}
            <div className="space-y-5">
              <div className="p-4 bg-[#f5f1e8] border border-[#e5dfd2] rounded text-xs text-[#173f35] tabular-nums">
                {totals.qualifiesFreeDelivery ? (
                  <p className="font-semibold">
                    ✦ You qualify for complimentary delivery across active zones (order ≥{' '}
                    {formatKes(threshold)}).
                  </p>
                ) : (
                  <p>
                    Add <strong>{formatKes(remainingForFree)}</strong> more for complimentary
                    delivery (orders from {formatKes(threshold)}).
                  </p>
                )}
                <div className="h-1.5 bg-[#dfd8c8] rounded-full overflow-hidden mt-2.5">
                  <div
                    className="h-full bg-gradient-to-r from-[#173f35] to-[#b89555] rounded-full transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <ul className="divide-y divide-[#e5dfd2] border-t border-b border-[#e5dfd2]">
                {totals.items.map((item) => (
                  <li
                    key={`${item.product.id}-${item.variant.id}`}
                    className="py-5 flex gap-4 sm:gap-5 items-center"
                  >
                    <Link
                      to={`/product/${item.product.slug}`}
                      className="w-24 h-28 rounded overflow-hidden bg-[#f5f1e8] shrink-0"
                    >
                      <ProductArtwork
                        imageUrl={item.product.imageUrl}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            to={`/product/${item.product.slug}`}
                            className="font-serif text-xl sm:text-2xl font-medium text-[#173f35] hover:text-[#762d3d] leading-snug block"
                          >
                            {item.product.name}
                          </Link>
                          <p className="text-xs text-[#677068] mt-0.5">
                            {item.variant.label} · SKU {item.variant.sku}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => updateBagQty(item.product.id, item.variant.id, 0)}
                          aria-label={`Remove ${item.product.name} from bag`}
                          className="w-11 h-11 -mr-2 rounded-full inline-flex items-center justify-center text-[#762d3d] hover:bg-[#f5f1e8] shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="inline-flex items-center border border-[#e5dfd2] rounded bg-white">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.product.name}`}
                            onClick={() =>
                              updateBagQty(item.product.id, item.variant.id, item.quantity - 1)
                            }
                            className="w-11 h-11 flex items-center justify-center text-[#173f35] hover:bg-[#f5f1e8] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="w-9 text-center text-sm font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.product.name}`}
                            disabled={item.quantity >= item.variant.stock}
                            onClick={() =>
                              updateBagQty(item.product.id, item.variant.id, item.quantity + 1)
                            }
                            className="w-11 h-11 flex items-center justify-center text-[#173f35] hover:bg-[#f5f1e8] disabled:opacity-35 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="text-right tabular-nums">
                          <strong className="block text-sm font-bold text-[#1e2722]">
                            {formatKes(item.lineTotalKes)}
                          </strong>
                          <small className="text-xs text-[#677068]">
                            {formatKes(item.variant.priceKes)} each
                          </small>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Sticky Ivory Order Summary */}
            <aside className="bg-[#f5f1e8] border border-[#e5dfd2] rounded p-6 sticky top-28 space-y-5">
              <h2 className="font-serif text-2xl font-medium text-[#173f35]">Order Summary</h2>

              {/* Delivery Zone */}
              <div className="space-y-1.5">
                <label
                  htmlFor="cart-zone"
                  className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#173f35]"
                >
                  Delivery Zone
                </label>
                <select
                  id="cart-zone"
                  value={state.selectedDeliveryZoneId}
                  onChange={(e) => setDeliveryZone(e.target.value)}
                  className="w-full min-h-11 px-3 border border-[#d6cebe] rounded bg-white text-base sm:text-xs text-[#1e2722] outline-none focus:border-[#b89555]"
                >
                  {activeZones.map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.name} ({formatKes(zone.feeKes)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Promo Code */}
              <form onSubmit={handleCouponSubmit} className="space-y-2">
                <label
                  htmlFor="cart-promo"
                  className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#173f35]"
                >
                  Promo Code
                </label>
                <div className="flex gap-2">
                  <input
                    id="cart-promo"
                    type="text"
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value);
                      if (couponFeedback) setCouponFeedback(null);
                    }}
                    placeholder="e.g. FESTIVE10"
                    className="flex-1 min-w-0 min-h-11 px-3 border border-[#d6cebe] rounded bg-white text-base sm:text-xs text-[#1e2722] outline-none focus:border-[#b89555]"
                  />
                  <button
                    type="submit"
                    className="min-h-11 px-4 rounded border border-[#173f35] text-[#173f35] text-xs font-semibold uppercase tracking-[0.08em] hover:bg-[#173f35] hover:text-white transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {couponFeedback && (
                  <p className="text-xs text-[#762d3d] font-medium">{couponFeedback}</p>
                )}
                {state.appliedCouponCode && (
                  <div className="flex items-center justify-between text-xs text-[#173f35] bg-white/80 px-3 py-2 rounded border border-[#dcd5c7]">
                    <span>
                      Code <strong>{state.appliedCouponCode}</strong> applied
                    </span>
                    <button
                      type="button"
                      onClick={() => applyCoupon(null)}
                      className="text-[#762d3d] font-semibold underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </form>

              {/* Totals */}
              <div className="divide-y divide-[#dcd5c7] text-sm tabular-nums">
                <div className="flex justify-between py-2.5 text-[#4a554e]">
                  <span>Subtotal</span>
                  <span>{formatKes(totals.subtotalKes)}</span>
                </div>
                {totals.discountKes > 0 && (
                  <div className="flex justify-between py-2.5 text-[#762d3d] font-medium">
                    <span>Discount</span>
                    <span>−{formatKes(totals.discountKes)}</span>
                  </div>
                )}
                <div className="flex justify-between py-2.5 text-[#4a554e]">
                  <span>Delivery</span>
                  <span>
                    {totals.deliveryFeeKes === 0 ? 'Complimentary' : formatKes(totals.deliveryFeeKes)}
                  </span>
                </div>
                <div className="flex justify-between pt-3.5 text-base font-bold text-[#173f35]">
                  <span>Estimated Total</span>
                  <span>{formatKes(totals.totalKes)}</span>
                </div>
              </div>

              <Link
                to="/checkout"
                className="w-full min-h-12 rounded bg-[#173f35] text-white text-xs font-semibold uppercase tracking-[0.1em] inline-flex items-center justify-center gap-2 hover:bg-[#244e42] transition-colors"
              >
                Proceed to checkout
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

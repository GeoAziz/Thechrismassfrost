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
  const progressPct = threshold > 0 ? Math.min(100, Math.round((netSubtotal / threshold) * 100)) : 100;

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
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e9e6df] pb-5">
        <div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#24221f] hover:text-[#b18b58] mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Continue Shopping</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#24221f]">
            Shopping Cart ({totals.items.reduce((s, i) => s + i.quantity, 0)})
          </h1>
        </div>
      </div>

      {totals.items.length === 0 ? (
        <div className="p-14 bg-white border border-[#e9e6df] rounded-[9px] text-center space-y-4">
          <ShoppingBag className="w-8 h-8 text-[#77736d] mx-auto" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-[#24221f]">Your cart is empty</h2>
            <p className="text-sm text-[#77736d]">
              Browse the TheChrismassFrost demo catalog to add items and test promo codes or checkout.
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#24221f] text-white text-sm font-semibold rounded-[6px]"
          >
            <span>Explore Catalog</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cart Line Items */}
          <div className="lg:col-span-7 space-y-4">
            <div className="p-4 bg-[#f5f2eb] border border-[#e9e6df] rounded-[9px] space-y-2 text-xs text-[#4f4b45] tabular-nums">
              {totals.qualifiesFreeDelivery ? (
                <p className="text-[#47724a] font-semibold">
                  Demo estimate: you qualify for free delivery across active zones (order ≥{' '}
                  {formatKes(threshold)}).
                </p>
              ) : (
                <p>
                  Demo estimate: add <strong>{formatKes(remainingForFree)}</strong> more for free delivery
                  (orders from {formatKes(threshold)}).
                </p>
              )}
              <div className="h-1.5 bg-[#e2ddd3] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#526b55] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <ul className="space-y-3">
              {totals.items.map((item) => (
                <li
                  key={`${item.product.id}-${item.variant.id}`}
                  className="p-4 bg-white border border-[#e9e6df] rounded-[9px] flex gap-4"
                >
                  <Link
                    to={`/product/${item.product.slug}`}
                    className="w-24 h-24 rounded-[6px] overflow-hidden bg-[#f5f2eb] shrink-0"
                  >
                    <ProductArtwork
                      imageUrl={item.product.imageUrl}
                      alt={item.product.name}
                      className="w-full h-full"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          to={`/product/${item.product.slug}`}
                          className="text-sm sm:text-base font-bold text-[#24221f] hover:underline"
                        >
                          {item.product.name}
                        </Link>
                        <p className="text-xs text-[#77736d]">
                          {item.variant.label} · SKU {item.variant.sku}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateBagQty(item.product.id, item.variant.id, 0)}
                        aria-label={`Remove ${item.product.name}`}
                        className="min-w-11 min-h-11 flex items-center justify-center rounded-[6px] text-[#77736d] hover:text-[#b94b42] hover:bg-[#f5f2eb] transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#dedad2] rounded-[6px]">
                        <button
                          type="button"
                          aria-label="Decrease item quantity"
                          onClick={() =>
                            updateBagQty(item.product.id, item.variant.id, item.quantity - 1)
                          }
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#f5f2eb] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="w-9 text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase item quantity"
                          onClick={() =>
                            updateBagQty(item.product.id, item.variant.id, item.quantity + 1)
                          }
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#f5f2eb] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <span className="text-base font-bold text-[#24221f] tabular-nums">
                        {formatKes(item.lineTotalKes)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Summary & Promo Code Sidebar */}
          <div className="lg:col-span-5 p-6 bg-white border border-[#e9e6df] rounded-[9px] space-y-5 lg:sticky lg:top-28">
            <h2 className="text-lg font-bold text-[#24221f]">Order Summary</h2>

            <form onSubmit={handleCouponSubmit} className="space-y-2">
              <label htmlFor="cart-coupon" className="block text-xs font-semibold text-[#4f4b45]">
                Demo Promo Code
              </label>
              <div className="flex gap-2">
                <input
                  id="cart-coupon"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="FESTIVE10 or THECHRISMASSFROST500"
                  className="flex-1 px-3 py-2 text-sm font-mono uppercase bg-white border border-[#dedad2] rounded-[6px]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-[#24221f] text-white rounded-[6px] hover:bg-[#3a3631] cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {totals.validCoupon && (
                <div className="flex items-center justify-between text-xs text-[#47724a] font-medium">
                  <span>
                    Applied {totals.validCoupon.code}: −{formatKes(totals.discountKes)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      applyCoupon(null);
                      setCouponFeedback(null);
                    }}
                    className="underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}
              {(couponFeedback || totals.couponError) && (
                <p className="text-xs text-[#b94b42]">{couponFeedback || totals.couponError}</p>
              )}
            </form>

            <div className="space-y-1.5">
              <label htmlFor="cart-zone" className="block text-xs font-semibold text-[#4f4b45]">
                Demo Kenyan Delivery Zone Estimate
              </label>
              <select
                id="cart-zone"
                value={totals.selectedZone?.id ?? state.selectedDeliveryZoneId}
                onChange={(e) => setDeliveryZone(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
              >
                {activeZones.map((zone) => (
                  <option key={zone.id} value={zone.id}>
                    {zone.name} ({zone.feeKes === 0 ? 'Free' : formatKes(zone.feeKes)} ·{' '}
                    {zone.estimatedDays})
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-4 border-t border-[#e9e6df] space-y-2 text-sm">
              <div className="flex justify-between text-[#77736d]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatKes(totals.subtotalKes)}</span>
              </div>
              {totals.discountKes > 0 && (
                <div className="flex justify-between text-[#47724a]">
                  <span>Promo Discount</span>
                  <span className="tabular-nums">−{formatKes(totals.discountKes)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#77736d]">
                <span>Estimated Delivery ({totals.selectedZone?.name ?? 'Kenyan zone'})</span>
                <span className="tabular-nums">
                  {totals.deliveryFeeKes === 0 ? 'Free' : formatKes(totals.deliveryFeeKes)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#24221f] pt-2 border-t border-[#f0ede6]">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatKes(totals.totalKes)}</span>
              </div>
            </div>

            <Link
              to="/checkout"
              className="w-full inline-flex items-center justify-center gap-2 py-3 bg-[#24221f] text-white text-sm font-semibold rounded-[6px] hover:bg-[#3a3631] transition-colors"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

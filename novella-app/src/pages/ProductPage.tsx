import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Heart, Minus, Plus, ShieldCheck, Star, Truck, Undo2 } from 'lucide-react';
import { ProductArtwork } from '../components/ProductArtwork';
import { ProductCard } from '../components/ProductCard';
import { useDemoStore } from '../context/DemoStoreContext';
import { formatKes, formatShortDate } from '../lib/demoRepository';

type ProductTab = 'description' | 'specifications' | 'reviews';

export function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { state, wishlistIds, addItemToBag, toggleSavedProduct, submitReview } = useDemoStore();

  const product = state.products.find((p) => p.slug === slug && p.active) ?? null;

  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<ProductTab>('description');
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewNotice, setReviewNotice] = useState<string | null>(null);

  useEffect(() => {
    if (product) {
      const firstAvailable = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
      setSelectedVariantId(firstAvailable?.id ?? '');
      setQuantity(1);
      setActiveTab('description');
      setReviewNotice(null);
    }
  }, [product?.id]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="text-3xl font-bold text-[#24221f]">Product not found</h1>
        <p className="text-sm text-[#77736d]">
          This item is unavailable or removed in the local demo catalog.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#24221f] text-white text-sm font-semibold rounded-[5px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Catalog</span>
        </Link>
      </div>
    );
  }

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const isWishlisted = wishlistIds.includes(product.id);
  const hasCompareAt =
    activeVariant?.compareAtPriceKes != null &&
    activeVariant.compareAtPriceKes > activeVariant.priceKes;
  const discountPct = hasCompareAt
    ? Math.round(
        ((activeVariant.compareAtPriceKes! - activeVariant.priceKes) /
          activeVariant.compareAtPriceKes!) *
          100,
      )
    : 0;

  const sameCategory = state.products.filter(
    (p) => p.active && p.id !== product.id && p.category === product.category,
  );
  const otherProducts = state.products.filter(
    (p) => p.active && p.id !== product.id && p.category !== product.category,
  );
  const related = [...sameCategory, ...otherProducts].slice(0, 5);

  const handleAdd = (goCheckout = false) => {
    if (!activeVariant || activeVariant.stock <= 0) return;
    if (addItemToBag(product.id, activeVariant.id, quantity)) {
      navigate(goCheckout ? '/checkout' : '/cart');
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewTitle.trim() || !reviewComment.trim()) return;
    submitReview(product.id, {
      authorName: reviewName,
      rating: reviewRating,
      title: reviewTitle,
      comment: reviewComment,
    });
    setReviewName('');
    setReviewTitle('');
    setReviewComment('');
    setReviewNotice('Demo review saved locally.');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6 pb-24 lg:pb-12 space-y-10">
      {/* Breadcrumb & Back Navigation */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#77736d]">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 font-semibold text-[#24221f] hover:text-[#b18b58] mr-2 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back</span>
        </button>
        <Link to="/" className="hover:text-[#24221f]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link to="/shop" className="hover:text-[#24221f]">
          Shop
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          to={`/shop?category=${encodeURIComponent(product.category)}`}
          className="hover:text-[#24221f]"
        >
          {product.category}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#24221f] font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Product Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-6 lg:sticky lg:top-28 aspect-[4/3] rounded-[10px] overflow-hidden border border-[#e9e6df] bg-[#f5f2eb]">
          <ProductArtwork imageUrl={product.imageUrl} alt={product.name} className="w-full h-full" />
        </div>

        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-2 border-b border-[#e9e6df] pb-5">
            <p className="text-[11px] font-bold tracking-[0.1em] uppercase text-[#9b7752]">
              {product.category} · {product.brand}
            </p>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-[#24221f] leading-tight">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="inline-flex items-center gap-1.5 text-xs">
                <span className="inline-flex items-center gap-0.5 text-[#c78529]">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`w-3.5 h-3.5 ${
                        idx < Math.round(product.rating)
                          ? 'fill-[#c78529] text-[#c78529]'
                          : 'text-[#d9d4ca]'
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </span>
                <span className="font-semibold text-[#24221f] tabular-nums">
                  {product.rating.toFixed(1)}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('reviews')}
                  className="text-[#77736d] hover:text-[#24221f] underline tabular-nums cursor-pointer"
                >
                  ({product.reviewCount} reviews)
                </button>
              </div>
              <span className="text-xs font-mono text-[#77736d]">SKU {activeVariant?.sku}</span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3 pt-2">
              <span className="text-2xl sm:text-3xl font-bold text-[#24221f] tabular-nums">
                {formatKes(activeVariant?.priceKes ?? 0)}
              </span>
              {hasCompareAt && (
                <>
                  <span className="text-base text-[#9a948c] line-through tabular-nums">
                    {formatKes(activeVariant.compareAtPriceKes!)}
                  </span>
                  <span className="px-2 py-0.5 text-[11px] font-bold bg-[#f9e9e7] text-[#b94b42] rounded">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>

            <p className="text-sm leading-relaxed text-[#4f4b45] pt-2">{product.description}</p>
          </div>

          {/* Variants */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#24221f]">Select Option</span>
              <span
                className={`font-medium tabular-nums ${
                  (activeVariant?.stock ?? 0) === 0
                    ? 'text-[#b94b42]'
                    : (activeVariant?.stock ?? 0) <= 5
                      ? 'text-[#946a27]'
                      : 'text-[#47724a]'
                }`}
              >
                {(activeVariant?.stock ?? 0) === 0
                  ? 'Out of stock'
                  : (activeVariant?.stock ?? 0) <= 5
                    ? `Only ${activeVariant?.stock} left in demo stock`
                    : `${activeVariant?.stock} in stock`}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((variant) => {
                const selected = variant.id === activeVariant?.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => {
                      setSelectedVariantId(variant.id);
                      setQuantity(1);
                    }}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-[6px] border transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#24221f] bg-[#24221f] text-white'
                        : 'border-[#dedad2] bg-white text-[#24221f] hover:bg-[#f5f2eb]'
                    }`}
                  >
                    {variant.label} ({variant.stock > 0 ? `${variant.stock} left` : 'Out'})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center border border-[#dedad2] bg-white rounded-[6px]">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-11 h-11 flex items-center justify-center text-[#24221f] hover:bg-[#f5f2eb] cursor-pointer"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(Math.max(1, activeVariant?.stock ?? 1), q + 1),
                    )
                  }
                  className="w-11 h-11 flex items-center justify-center text-[#24221f] hover:bg-[#f5f2eb] cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                disabled={!activeVariant || activeVariant.stock <= 0}
                onClick={() => handleAdd(false)}
                className="w-full sm:w-auto flex-1 sm:min-w-[180px] min-h-[44px] px-6 py-3 bg-[#24221f] text-white text-sm font-semibold rounded-[6px] hover:bg-[#3a3631] disabled:bg-[#d9d4ca] disabled:text-[#77736d] disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {activeVariant && activeVariant.stock > 0
                  ? `Add to Cart · ${formatKes(activeVariant.priceKes * quantity)}`
                  : 'Currently Out of Stock'}
              </button>

              <button
                type="button"
                disabled={!activeVariant || activeVariant.stock <= 0}
                onClick={() => handleAdd(true)}
                className="px-5 py-3 border border-[#24221f] bg-white text-[#24221f] text-sm font-semibold rounded-[6px] hover:bg-[#f5f2eb] disabled:border-[#e9e6df] disabled:text-[#9a948c] disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                Buy Now
              </button>

              <button
                type="button"
                onClick={() => toggleSavedProduct(product.id)}
                aria-pressed={isWishlisted}
                className="inline-flex items-center gap-1.5 px-4 py-3 border border-[#dedad2] bg-white rounded-[6px] text-sm font-medium text-[#24221f] hover:bg-[#f5f2eb] cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 ${
                    isWishlisted ? 'fill-[#b94b42] text-[#b94b42]' : 'text-[#4f4b45]'
                  }`}
                  aria-hidden="true"
                />
                <span>{isWishlisted ? 'Saved' : 'Save'}</span>
              </button>
            </div>
          </div>

          {/* Delivery & Returns Assurance Box */}
          <div className="p-4 bg-[#f5f2eb] border border-[#e9e6df] rounded-[9px] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#4f4b45]">
            <div className="flex items-start gap-2">
              <Truck className="w-4 h-4 text-[#24221f] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#24221f]">Kenyan Delivery</p>
                <p className="tabular-nums">
                  Free over {formatKes(state.settings.freeDeliveryThresholdKes)}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Undo2 className="w-4 h-4 text-[#24221f] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#24221f]">30-Day Returns</p>
                <p>Demo return flow supported</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#24221f] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#24221f]">Verified Demo</p>
                <p>{product.originNote}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Product Detail Tabs (Description / Specifications / Reviews) */}
      <section className="pt-6 border-t border-[#e9e6df] space-y-6">
        <div
          role="tablist"
          aria-label="Product details tabs"
          className="flex flex-wrap gap-2 border-b border-[#e9e6df]"
        >
          {(
            [
              ['description', 'Description'],
              ['specifications', 'Specifications'],
              ['reviews', `Reviews (${product.reviews.length})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={activeTab === key}
              onClick={() => setActiveTab(key)}
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 -mb-px transition-colors cursor-pointer ${
                activeTab === key
                  ? 'border-[#24221f] text-[#24221f]'
                  : 'border-transparent text-[#77736d] hover:text-[#24221f]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {activeTab === 'description' && (
          <div className="max-w-3xl space-y-3 text-sm text-[#4f4b45] leading-relaxed">
            <p className="font-semibold text-[#24221f]">{product.shortDescription}</p>
            <p>{product.description}</p>
            <p className="text-xs text-[#77736d]">
              Catalog Note: Descriptions, ratings, and stock quantities are demo placeholders for
              local evaluation.
            </p>
          </div>
        )}

        {activeTab === 'specifications' && (
          <div className="max-w-2xl border border-[#e9e6df] rounded-[9px] bg-white overflow-hidden">
            <ul className="divide-y divide-[#e9e6df] text-sm">
              <li className="px-4 py-3 flex justify-between gap-4">
                <span className="text-[#77736d]">Brand</span>
                <span className="font-medium text-[#24221f]">{product.brand}</span>
              </li>
              <li className="px-4 py-3 flex justify-between gap-4">
                <span className="text-[#77736d]">Category</span>
                <span className="font-medium text-[#24221f]">{product.category}</span>
              </li>
              <li className="px-4 py-3 flex justify-between gap-4">
                <span className="text-[#77736d]">Active SKU</span>
                <span className="font-mono text-xs text-[#24221f]">{activeVariant?.sku}</span>
              </li>
              {product.specs.map((spec) => (
                <li key={spec} className="px-4 py-3 flex items-center gap-2 text-[#4f4b45]">
                  <Check className="w-3.5 h-3.5 text-[#526b55] shrink-0" aria-hidden="true" />
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-4">
              <div>
                <h2 className="text-xl font-bold text-[#24221f]">
                  Placeholder Customer Reviews ({product.reviews.length})
                </h2>
                <p className="text-xs text-[#77736d]">
                  Reviews shown here are local demo entries and not live verified purchases.
                </p>
              </div>

              {product.reviews.length === 0 ? (
                <p className="text-sm text-[#77736d] bg-white border border-[#e9e6df] rounded-[9px] p-5">
                  No placeholder reviews written yet for this item. Add a demo review on the right.
                </p>
              ) : (
                <div className="space-y-3">
                  {product.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-5 bg-white border border-[#e9e6df] rounded-[9px] space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#24221f]">{rev.title}</span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#c78529] tabular-nums">
                          <Star className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                          {rev.rating}/5
                        </span>
                      </div>
                      <p className="text-sm text-[#4f4b45]">{rev.comment}</p>
                      <p className="text-xs text-[#77736d]">
                        {rev.authorName} · {formatShortDate(rev.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={handleReviewSubmit}
              className="lg:col-span-5 p-6 bg-white border border-[#e9e6df] rounded-[9px] space-y-3 self-start"
            >
              <h3 className="text-base font-bold text-[#24221f]">Write a Demo Review</h3>
              <input
                type="text"
                required
                value={reviewName}
                onChange={(e) => setReviewName(e.target.value)}
                placeholder="Your name"
                aria-label="Reviewer name"
                className="w-full px-3 py-2 text-sm border border-[#dedad2] rounded-[6px] bg-white"
              />
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="pdp-rating" className="text-xs text-[#4f4b45]">
                  Rating
                </label>
                <select
                  id="pdp-rating"
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="px-2.5 py-1.5 text-sm border border-[#dedad2] rounded-[6px] bg-white"
                >
                  <option value={5}>5 — Excellent</option>
                  <option value={4}>4 — Good</option>
                  <option value={3}>3 — Fair</option>
                  <option value={2}>2 — Needs work</option>
                  <option value={1}>1 — Poor</option>
                </select>
              </div>
              <input
                type="text"
                required
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Headline"
                aria-label="Review headline"
                className="w-full px-3 py-2 text-sm border border-[#dedad2] rounded-[6px] bg-white"
              />
              <textarea
                rows={3}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share placeholder feedback..."
                aria-label="Review comment"
                className="w-full px-3 py-2 text-sm border border-[#dedad2] rounded-[6px] bg-white"
              />
              {reviewNotice && <p className="text-xs text-[#47724a] font-medium">{reviewNotice}</p>}
              <button
                type="submit"
                className="w-full py-2.5 bg-[#24221f] text-white text-xs font-semibold rounded-[6px] hover:bg-[#3a3631] cursor-pointer"
              >
                Post Demo Review
              </button>
            </form>
          </div>
        )}
      </section>

      {/* You May Also Like */}
      {related.length > 0 && (
        <section className="pt-8 border-t border-[#e9e6df] space-y-5">
          <h2 className="text-xl sm:text-[22px] font-bold tracking-[-0.02em] text-[#24221f]">
            You may also like
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3.5">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                isWishlisted={wishlistIds.includes(item.id)}
                onToggleWishlist={toggleSavedProduct}
                onQuickAdd={(pid, vid) => addItemToBag(pid, vid, 1)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom Purchase Bar */}
      <div className="lg:hidden fixed bottom-[calc(64px+env(safe-area-inset-bottom))] md:bottom-0 inset-x-0 z-20 bg-white/95 backdrop-blur border-t border-[#e9e6df] px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#24221f] truncate">{product.name}</p>
          <p className="text-sm font-bold text-[#24221f] tabular-nums">
            {formatKes((activeVariant?.priceKes ?? 0) * quantity)}
          </p>
        </div>
        <button
          type="button"
          disabled={!activeVariant || activeVariant.stock <= 0}
          onClick={() => handleAdd(false)}
          className="px-4 py-2.5 bg-[#24221f] text-white text-xs font-semibold rounded-[6px] disabled:bg-[#d9d4ca] shrink-0 cursor-pointer"
        >
          {activeVariant && activeVariant.stock > 0 ? 'Add to Cart' : 'Sold Out'}
        </button>
      </div>
    </div>
  );
}

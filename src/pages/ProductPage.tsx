import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Heart, Minus, Plus, ShieldCheck, ShoppingBag, Truck, Undo2 } from 'lucide-react';
import { ProductArtwork } from '../components/ProductArtwork';
import { ProductCard } from '../components/ProductCard';
import { QuickViewModal } from '../components/QuickViewModal';
import { useDemoStore } from '../context/DemoStoreContext';
import { formatKes, formatShortDate } from '../lib/demoRepository';
import type { Product } from '../types/store';

export function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { state, wishlistIds, addItemToBag, toggleSavedProduct, submitReview } = useDemoStore();

  const product = state.products.find((p) => p.slug === slug && p.active) ?? null;

  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewNotice, setReviewNotice] = useState<string | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (product) {
      const firstAvailable = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
      setSelectedVariantId(firstAvailable?.id ?? '');
      setQuantity(1);
      setReviewNotice(null);
    }
  }, [product?.id]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-20 text-center space-y-4">
        <h1 className="font-serif text-4xl text-[#173f35]">Product not found</h1>
        <p className="text-sm text-[#677068]">
          This item is unavailable or removed in the local catalog.
        </p>
        <Link
          to="/shop"
          className="inline-flex min-h-11 items-center gap-2 px-6 rounded bg-[#173f35] text-white text-xs font-semibold uppercase tracking-[0.1em]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Catalog
        </Link>
      </div>
    );
  }

  const verifiedReviews = product.reviews.filter((review) => !review.isPlaceholder);
  const verifiedRating =
    verifiedReviews.length > 0
      ? verifiedReviews.reduce((sum, review) => sum + review.rating, 0) / verifiedReviews.length
      : null;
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
  const stockCount = activeVariant?.stock ?? 0;

  const sameCategory = state.products.filter(
    (p) => p.active && p.id !== product.id && p.category === product.category,
  );
  const otherProducts = state.products.filter(
    (p) => p.active && p.id !== product.id && p.category !== product.category,
  );
  const related = [...sameCategory, ...otherProducts].slice(0, 4);

  const handleAdd = (goCheckout = false) => {
    if (!activeVariant || activeVariant.stock <= 0) return;
    if (addItemToBag(product.id, activeVariant.id, quantity)) {
      if (goCheckout) navigate('/checkout');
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
    setReviewNotice('Thank you — your review has been saved.');
  };

  return (
    <div className="pb-24 md:pb-14">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="max-w-[1280px] mx-auto px-5 sm:px-7 pt-5 flex flex-wrap items-center gap-1.5 text-xs text-[#677068]"
      >
        <Link to="/" className="text-[#173f35] font-medium hover:text-[#762d3d]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link to="/shop" className="text-[#173f35] font-medium hover:text-[#762d3d]">
          Shop
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          to={`/shop?category=${encodeURIComponent(product.category)}`}
          className="text-[#173f35] font-medium hover:text-[#762d3d]"
        >
          {product.category}
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="truncate">
          {product.name}
        </span>
      </nav>

      {/* Main Product Section */}
      <div className="max-w-[1280px] mx-auto px-5 sm:px-7 pt-6 grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-8 lg:gap-14 items-start">
        {/* Sticky 4:5 Media */}
        <div className="lg:sticky lg:top-28">
          <div className="relative aspect-[4/5] rounded overflow-hidden bg-[#efeae0] border border-[#e5dfd2]">
            <ProductArtwork
              imageUrl={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {hasCompareAt && (
              <span className="absolute left-3.5 top-3.5 bg-[#762d3d] text-white px-3 py-1 rounded-[2px] text-[11px] font-bold uppercase tracking-[0.1em]">
                Save {discountPct}%
              </span>
            )}
          </div>
        </div>

        {/* Product Copy & Controls */}
        <div className="space-y-5">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#83642b]">
              {product.category} · {product.brand}
            </span>
            <h1 className="font-serif font-normal text-[clamp(34px,4vw,48px)] leading-[1.06] text-[#173f35] mt-2 mb-3">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full ${
                  stockCount === 0
                    ? 'bg-[#f9e9e7] text-[#762d3d]'
                    : stockCount <= 5
                      ? 'bg-[#fdf3e3] text-[#7a470d]'
                      : 'bg-[#edf5f1] text-[#173f35]'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current" />
                {stockCount === 0
                  ? 'Out of stock'
                  : stockCount <= 5
                    ? `Only ${stockCount} left`
                    : `${stockCount} in stock`}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-[#f5f1e8] text-[#173f35] border border-[#e5dfd2]">
                <Truck className="w-3.5 h-3.5 text-[#b89555]" aria-hidden="true" />
                Same-day Nairobi dispatch
              </span>
              {verifiedRating !== null && (
                <span className="text-xs text-[#a87d34] font-medium tabular-nums">
                  ★ {verifiedRating.toFixed(1)} ({verifiedReviews.length})
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <span
                className={`text-2xl font-bold tabular-nums ${
                  hasCompareAt ? 'text-[#762d3d]' : 'text-[#1e2722]'
                }`}
              >
                {formatKes(activeVariant?.priceKes ?? 0)}
              </span>
              {hasCompareAt && (
                <span className="text-base text-[#677068] line-through tabular-nums">
                  {formatKes(activeVariant.compareAtPriceKes!)}
                </span>
              )}
              <span className="text-xs font-mono text-[#677068] ml-auto">
                SKU {activeVariant?.sku}
              </span>
            </div>

            <p className="text-[15px] leading-[1.8] text-[#4a554e] mt-4">
              {product.description}
            </p>
          </div>

          {/* Variant Selector */}
          <div>
            <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#173f35] mb-2.5">
              Option: <strong className="font-semibold normal-case tracking-normal text-[#1e2722]">{activeVariant?.label}</strong>
            </span>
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
                    className={`min-h-11 px-4 rounded border text-[13px] font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#173f35] bg-[#173f35] text-white'
                        : 'border-[#e5dfd2] bg-white text-[#1e2722] hover:border-[#173f35]'
                    }`}
                  >
                    {variant.label} {variant.stock === 0 ? '(Out)' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center border border-[#e5dfd2] bg-white rounded">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-11 h-11 flex items-center justify-center text-[#173f35] hover:bg-[#f5f1e8] disabled:opacity-35 cursor-pointer"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={quantity >= Math.max(1, stockCount)}
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, stockCount), q + 1))
                  }
                  className="w-11 h-11 flex items-center justify-center text-[#173f35] hover:bg-[#f5f1e8] disabled:opacity-35 cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => toggleSavedProduct(product.id)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                aria-pressed={isWishlisted}
                className="w-11 h-11 rounded border border-[#e5dfd2] bg-white inline-flex items-center justify-center text-[#173f35] hover:border-[#173f35] cursor-pointer"
              >
                <Heart
                  className={`w-5 h-5 ${
                    isWishlisted ? 'fill-[#762d3d] text-[#762d3d]' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={stockCount <= 0}
                onClick={() => handleAdd(false)}
                className="flex-1 min-w-[180px] min-h-12 px-5 rounded bg-[#173f35] text-white text-xs font-semibold uppercase tracking-[0.1em] inline-flex items-center justify-center gap-2 hover:bg-[#244e42] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                {stockCount > 0 ? 'Add to bag' : 'Out of stock'}
              </button>
              <button
                type="button"
                disabled={stockCount <= 0}
                onClick={() => handleAdd(true)}
                className="flex-1 min-w-[160px] min-h-12 px-5 rounded border border-[#173f35] text-[#173f35] text-xs font-semibold uppercase tracking-[0.1em] inline-flex items-center justify-center hover:bg-[#173f35] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                Buy now
              </button>
            </div>
          </div>

          {/* Editorial Accordions */}
          <div className="border-t border-[#e5dfd2] pt-2">
            <details open className="border-b border-[#e5dfd2] py-1">
              <summary className="cursor-pointer min-h-11 flex items-center justify-between text-xs font-bold uppercase tracking-[0.12em] text-[#173f35]">
                Details &amp; Craft
              </summary>
              <p className="text-sm text-[#4a554e] leading-relaxed pb-3">
                {product.description}
              </p>
            </details>

            <details className="border-b border-[#e5dfd2] py-1">
              <summary className="cursor-pointer min-h-11 flex items-center justify-between text-xs font-bold uppercase tracking-[0.12em] text-[#173f35]">
                Delivery &amp; Returns
              </summary>
              <ul className="text-sm text-[#4a554e] leading-relaxed pb-3 space-y-1.5 list-disc pl-5">
                <li>Same-day Nairobi dispatch for orders placed before 2:00 PM.</li>
                <li>Complimentary Nairobi delivery on orders above KSh 4,500.</li>
                <li>7-day easy returns &amp; exchanges on unused items.</li>
              </ul>
            </details>

            <details className="border-b border-[#e5dfd2] py-1">
              <summary className="cursor-pointer min-h-11 flex items-center justify-between text-xs font-bold uppercase tracking-[0.12em] text-[#173f35]">
                Payment &amp; Security
              </summary>
              <div className="text-sm text-[#4a554e] leading-relaxed pb-3 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#b89555] shrink-0 mt-1" aria-hidden="true" />
                <span>
                  Pay securely via M-Pesa or Cash on Delivery. All orders are verified before
                  dispatch.
                </span>
              </div>
            </details>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-7 mt-16 pt-12 border-t border-[#e5dfd2]">
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-10">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b89555]">
              Customer Notes
            </span>
            <h2 className="font-serif text-3xl text-[#173f35] mt-1 mb-5">
              Verified Reviews ({verifiedReviews.length})
            </h2>
            {verifiedReviews.length === 0 ? (
              <p className="text-sm text-[#677068]">
                No verified reviews yet. Be the first to share your thoughts on this piece.
              </p>
            ) : (
              <div className="space-y-4">
                {verifiedReviews.map((review) => (
                  <article
                    key={review.id}
                    className="border border-[#e5dfd2] rounded bg-white p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <strong className="font-serif text-xl font-medium text-[#173f35]">
                        {review.title}
                      </strong>
                      <span className="text-xs text-[#a87d34]">
                        {'★'.repeat(review.rating)}
                        {'☆'.repeat(5 - review.rating)}
                      </span>
                    </div>
                    <p className="text-sm text-[#4a554e] leading-relaxed my-2">
                      {review.comment}
                    </p>
                    <small className="text-xs text-[#677068]">
                      {review.authorName} · {formatShortDate(review.createdAt)}
                    </small>
                  </article>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={handleReviewSubmit}
            className="bg-[#f5f1e8] border border-[#e5dfd2] rounded p-6 space-y-3.5 h-max"
          >
            <h3 className="font-serif text-2xl text-[#173f35]">Write a review</h3>
            <input
              type="text"
              required
              value={reviewName}
              onChange={(e) => setReviewName(e.target.value)}
              placeholder="Your name"
              className="w-full min-h-11 px-3.5 border border-[#d9d1c2] rounded bg-white text-base sm:text-sm outline-none focus:border-[#b89555]"
            />
            <select
              value={reviewRating}
              onChange={(e) => setReviewRating(Number(e.target.value))}
              aria-label="Rating"
              className="w-full min-h-11 px-3.5 border border-[#d9d1c2] rounded bg-white text-base sm:text-sm outline-none focus:border-[#b89555]"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} Stars
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              placeholder="Review headline"
              className="w-full min-h-11 px-3.5 border border-[#d9d1c2] rounded bg-white text-base sm:text-sm outline-none focus:border-[#b89555]"
            />
            <textarea
              required
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share what you loved about it…"
              className="w-full p-3.5 border border-[#d9d1c2] rounded bg-white text-base sm:text-sm outline-none focus:border-[#b89555]"
            />
            <button
              type="submit"
              className="w-full min-h-11 rounded bg-[#173f35] text-white text-xs font-semibold uppercase tracking-[0.1em] hover:bg-[#244e42] cursor-pointer"
            >
              Submit review
            </button>
            {reviewNotice && (
              <p className="text-xs font-medium text-[#173f35]">{reviewNotice}</p>
            )}
          </form>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="max-w-[1280px] mx-auto px-5 sm:px-7 mt-16">
          <div className="text-center mb-8">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b89555]">
              Pairs beautifully with
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#173f35] mt-1.5">
              You may also like
            </h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                isWishlisted={wishlistIds.includes(item.id)}
                onToggleWishlist={toggleSavedProduct}
                onQuickAdd={(productId, variantId) => addItemToBag(productId, variantId, 1)}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </section>
      )}

      {/* Sticky Mobile CTA Bar */}
      <div className="md:hidden fixed left-0 right-0 bottom-[58px] z-30 bg-[#fffdf8]/98 backdrop-blur-md border-t border-[#e5dfd2] px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-6px_20px_rgba(18,38,29,0.08)]">
        <div className="min-w-0">
          <strong className="block text-sm font-bold text-[#173f35] tabular-nums">
            {formatKes(activeVariant?.priceKes ?? 0)}
          </strong>
          <small className="block text-xs text-[#677068] truncate">{activeVariant?.label}</small>
        </div>
        <button
          type="button"
          disabled={stockCount <= 0}
          onClick={() => handleAdd(false)}
          className="min-h-11 px-5 rounded bg-[#173f35] text-white text-xs font-semibold uppercase tracking-[0.1em] shrink-0 disabled:opacity-40"
        >
          {stockCount > 0 ? 'Add to bag' : 'Out of stock'}
        </button>
      </div>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToBag={(productId, variantId) => addItemToBag(productId, variantId, 1)}
      />
    </div>
  );
}

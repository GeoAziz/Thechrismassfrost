import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Eye, Heart, ShoppingBag } from 'lucide-react';
import { formatKes } from '../lib/demoRepository';
import type { Product } from '../types/store';
import { ProductArtwork } from './ProductArtwork';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (productId: string, variantId: string) => void;
  onQuickView?: (product: Product) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onQuickAdd,
  onQuickView,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);

  const primaryVariant = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
  const startingPrice = primaryVariant?.priceKes ?? product.variants[0]?.priceKes ?? 0;
  const compareAtPrice = primaryVariant?.compareAtPriceKes;
  const hasDiscount = typeof compareAtPrice === 'number' && compareAtPrice > startingPrice;
  const savePercent = hasDiscount
    ? Math.round(((compareAtPrice - startingPrice) / compareAtPrice) * 100)
    : 0;
  const totalStock = product.variants.reduce((acc, v) => acc + v.stock, 0);
  const isLowStock = totalStock > 0 && totalStock <= 5;
  const verifiedReviews = product.reviews.filter((review) => !review.isPlaceholder);
  const verifiedRating =
    verifiedReviews.length > 0
      ? verifiedReviews.reduce((sum, review) => sum + review.rating, 0) / verifiedReviews.length
      : null;

  const handleAddClick = () => {
    if (!primaryVariant || primaryVariant.stock <= 0) return;
    onQuickAdd(product.id, primaryVariant.id);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group relative min-w-0 flex flex-col h-full">
      <div className="relative aspect-[4/5] rounded bg-[#efeae0] overflow-hidden">
        <Link
          to={`/product/${product.slug}`}
          className="block w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b89555]"
          aria-label={`View details for ${product.name}`}
        >
          <ProductArtwork
            imageUrl={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
          />
        </Link>

        {/* Badge Stack */}
        <div className="absolute left-2.5 right-14 top-2.5 flex flex-col items-start gap-1.5 z-10 pointer-events-none">
          {hasDiscount && (
            <span className="bg-[#762d3d] text-white px-2.5 py-1 rounded-[2px] text-[10px] font-bold tracking-[0.1em] uppercase shadow-sm">
              Save {savePercent}%
            </span>
          )}
          {!hasDiscount && product.featured && (
            <span className="bg-[#fffdf8]/95 text-[#173f35] px-2.5 py-1 rounded-[2px] text-[10px] font-bold tracking-[0.1em] uppercase shadow-sm">
              Festive Pick
            </span>
          )}
          {isLowStock && (
            <span className="bg-[#fff4e2] text-[#7a470d] border border-[#b89555]/40 px-2.5 py-1 rounded-[2px] text-[10px] font-bold tracking-[0.08em] uppercase">
              Only {totalStock} left
            </span>
          )}
        </div>

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          aria-pressed={isWishlisted}
          className="absolute right-2 top-2 z-10 w-11 h-11 rounded-full bg-[#fffdf8]/94 flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:bg-white hover:scale-105 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b89555]"
        >
          <Heart
            className={`w-[18px] h-[18px] ${
              isWishlisted ? 'fill-[#762d3d] text-[#762d3d]' : 'text-[#173f35]'
            }`}
            aria-hidden="true"
          />
        </button>

        {/* Quick View Hover Button */}
        {onQuickView && (
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="absolute left-2.5 right-2.5 bottom-2.5 z-10 bg-[#fffdf8]/95 backdrop-blur-sm text-[#173f35] border border-[#173f35]/15 rounded-[3px] py-2.5 px-3 text-[11px] font-semibold tracking-[0.1em] uppercase inline-flex items-center justify-center gap-1.5 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 focus-visible:opacity-100 focus-visible:translate-y-0 hover:bg-[#173f35] hover:text-white hover:border-[#173f35] transition-all duration-200 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            Quick view
          </button>
        )}
      </div>

      {/* Product Info */}
      <div className="pt-3.5 px-0.5 flex-1 flex flex-col">
        <span className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#83642b] truncate">
          {product.category}
          {totalStock === 0 ? ' · Out of stock' : ''}
        </span>

        <h3 className="font-serif text-[21px] leading-[1.2] font-medium text-[#173f35] mt-1.5 mb-2 line-clamp-2 min-h-[2.4em]">
          <Link
            to={`/product/${product.slug}`}
            className="hover:text-[#762d3d] transition-colors"
          >
            {product.name}
          </Link>
        </h3>

        <div className="flex items-baseline gap-2 flex-wrap">
          <span
            className={`text-sm font-bold tabular-nums whitespace-nowrap ${
              hasDiscount ? 'text-[#762d3d]' : 'text-[#1e2722]'
            }`}
          >
            {formatKes(startingPrice)}
          </span>
          {hasDiscount && (
            <span className="text-[13px] text-[#677068] line-through tabular-nums whitespace-nowrap">
              {formatKes(compareAtPrice)}
            </span>
          )}
        </div>

        {verifiedRating !== null && (
          <div className="text-xs text-[#a87d34] mt-1.5 flex items-center gap-1 tabular-nums">
            <span aria-label={`Rated ${verifiedRating.toFixed(1)} out of 5`}>
              {Array.from({ length: 5 }, (_, index) => (
                <span key={index}>{index < Math.round(verifiedRating) ? '★' : '☆'}</span>
              ))}
            </span>
            <span className="text-[#677068]">({verifiedReviews.length})</span>
          </div>
        )}

        <div className="mt-auto pt-3">
          <button
            type="button"
            disabled={!primaryVariant || primaryVariant.stock <= 0}
            onClick={handleAddClick}
            className={`w-full min-h-11 px-3.5 rounded border text-[11px] font-semibold tracking-[0.11em] uppercase inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b89555] ${
              justAdded
                ? 'bg-[#173f35] text-white border-[#173f35]'
                : 'bg-transparent text-[#173f35] border-[#173f35] hover:bg-[#173f35] hover:text-white'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" /> Added
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                {primaryVariant && primaryVariant.stock > 0 ? 'Add to bag' : 'Out of stock'}
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

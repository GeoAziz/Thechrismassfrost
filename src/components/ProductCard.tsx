import { Link } from 'react-router-dom';
import { Heart, Plus } from 'lucide-react';
import { formatKes } from '../lib/demoRepository';
import type { Product } from '../types/store';
import { ProductArtwork } from './ProductArtwork';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (productId: string, variantId: string) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onQuickAdd,
}: ProductCardProps) {
  const primaryVariant = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
  const startingPrice = primaryVariant?.priceKes ?? product.variants[0]?.priceKes ?? 0;
  const compareAtPrice = primaryVariant?.compareAtPriceKes;
  const hasDiscount = typeof compareAtPrice === 'number' && compareAtPrice > startingPrice;
  const totalStock = product.variants.reduce((acc, v) => acc + v.stock, 0);
  const verifiedReviews = product.reviews.filter((review) => !review.isPlaceholder);
  const verifiedRating =
    verifiedReviews.length > 0
      ? verifiedReviews.reduce((sum, review) => sum + review.rating, 0) / verifiedReviews.length
      : null;

  return (
    <article className="group border border-[#efede8] rounded-lg overflow-hidden bg-white relative min-w-0 flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_40px_rgba(35,31,26,0.10)]">
      <div className="relative h-[180px] bg-[#f5f4f1] overflow-hidden">
        <Link
          to={`/product/${product.slug}`}
          className="block w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b18b58]"
          aria-label={`View details for ${product.name}`}
        >
          <ProductArtwork
            imageUrl={product.imageUrl}
            alt={product.name}
            className="w-full h-full transition-transform duration-300 group-hover:scale-[1.04]"
          />
        </Link>
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          aria-pressed={isWishlisted}
          className="absolute right-2.5 top-2.5 w-11 h-11 rounded-full bg-white/90 flex items-center justify-center hover:bg-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-offset-2"
        >
          <Heart
            className={`w-4 h-4 ${
              isWishlisted ? 'fill-[#b94b42] text-[#b94b42]' : 'text-[#24221f]'
            }`}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="p-3 flex-1 flex flex-col justify-between gap-2">
        <div>
          <h3 className="text-[13px] font-semibold text-[#24221f] line-clamp-2 min-h-[2.4em]">
            <Link to={`/product/${product.slug}`} className="hover:text-[#b18b58] transition-colors">
              {product.name}
            </Link>
          </h3>
          <p className="text-[11px] text-[#77736d] mt-0.5 truncate">
            {product.category}
            {totalStock === 0 ? ' · Demo stock unavailable' : ''}
          </p>
          {verifiedRating !== null && (
            <div className="text-[11px] text-[#b28b45] mt-1 flex items-center gap-1 tabular-nums">
              <span aria-label={`Rated ${verifiedRating.toFixed(1)} out of 5`}>
                {Array.from({ length: 5 }, (_, index) => (
                  <span key={index}>{index < Math.round(verifiedRating) ? '★' : '☆'}</span>
                ))}
              </span>
              <span className="text-[#77736d]">({verifiedReviews.length})</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 pt-1">
          <div className="min-w-0 flex items-baseline gap-1.5 flex-wrap">
            <span className="text-[13px] font-bold text-[#24221f] tabular-nums whitespace-nowrap">
              {formatKes(startingPrice)}
            </span>
            {hasDiscount && (
              <span className="text-[11px] text-[#9e9a93] line-through tabular-nums whitespace-nowrap">
                {formatKes(compareAtPrice)}
              </span>
            )}
          </div>
          <button
            type="button"
            title={primaryVariant && primaryVariant.stock > 0 ? 'Add to cart' : 'Unavailable in demo stock'}
            aria-label={
              primaryVariant && primaryVariant.stock > 0
                ? `Add ${product.name} to cart`
                : `${product.name} is unavailable in demo stock`
            }
            disabled={!primaryVariant || primaryVariant.stock <= 0}
            onClick={() => primaryVariant && onQuickAdd(product.id, primaryVariant.id)}
            className="ml-auto w-11 h-11 rounded-[5px] border border-[#e5e1da] bg-white text-[#24221f] flex items-center justify-center hover:bg-[#24221f] hover:text-white hover:border-[#24221f] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-offset-2"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

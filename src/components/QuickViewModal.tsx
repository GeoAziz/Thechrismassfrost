import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ShoppingBag, X } from 'lucide-react';
import { formatKes } from '../lib/demoRepository';
import type { Product } from '../types/store';
import { ProductArtwork } from './ProductArtwork';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToBag: (productId: string, variantId: string) => void;
}

export function QuickViewModal({ product, onClose, onAddToBag }: QuickViewModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!product) return;
    const firstInStock = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
    setSelectedVariantId(firstInStock?.id ?? '');
    setAdded(false);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const price = activeVariant?.priceKes ?? 0;
  const compareAt = activeVariant?.compareAtPriceKes;
  const hasDiscount = typeof compareAt === 'number' && compareAt > price;

  const handleAdd = () => {
    if (!activeVariant || activeVariant.stock <= 0) return;
    onAddToBag(product.id, activeVariant.id);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#102b24]/55 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view: ${product.name}`}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[780px] max-h-[90vh] overflow-y-auto bg-[#fffdf8] border border-[#e5dfd2] rounded shadow-[0_28px_72px_rgba(12,26,20,0.22)] grid grid-cols-1 sm:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute right-3 top-3 z-10 w-11 h-11 rounded-full bg-[#fffdf8]/95 text-[#173f35] inline-flex items-center justify-center shadow hover:bg-[#f5f1e8]"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="aspect-[4/5] sm:aspect-auto bg-[#efeae0] overflow-hidden">
          <ProductArtwork
            imageUrl={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#83642b]">
              {product.category}
            </span>
            <h2 className="font-serif text-3xl font-medium text-[#173f35] leading-tight mt-1.5">
              {product.name}
            </h2>
            <div className="flex items-baseline gap-2.5 mt-3">
              <span
                className={`text-lg font-bold tabular-nums ${
                  hasDiscount ? 'text-[#762d3d]' : 'text-[#1e2722]'
                }`}
              >
                {formatKes(price)}
              </span>
              {hasDiscount && (
                <span className="text-sm text-[#677068] line-through tabular-nums">
                  {formatKes(compareAt)}
                </span>
              )}
            </div>
            <p className="text-sm text-[#4a554e] leading-relaxed mt-3.5">
              {product.shortDescription || product.description}
            </p>

            {product.variants.length > 1 && (
              <div className="mt-5">
                <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#173f35] mb-2">
                  Option
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => (
                    <button
                      key={variant.id}
                      type="button"
                      disabled={variant.stock <= 0}
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`min-h-10 px-3.5 rounded border text-xs font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                        activeVariant?.id === variant.id
                          ? 'border-[#173f35] bg-[#173f35] text-white'
                          : 'border-[#e5dfd2] bg-white text-[#1e2722] hover:border-[#173f35]'
                      }`}
                    >
                      {variant.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              disabled={!activeVariant || activeVariant.stock <= 0}
              onClick={handleAdd}
              className="w-full min-h-11 rounded bg-[#173f35] text-white text-xs font-semibold uppercase tracking-[0.1em] inline-flex items-center justify-center gap-2 hover:bg-[#244e42] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {added ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" /> Added to bag
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  {activeVariant && activeVariant.stock > 0 ? 'Add to bag' : 'Out of stock'}
                </>
              )}
            </button>
            <Link
              to={`/product/${product.slug}`}
              onClick={onClose}
              className="w-full min-h-11 rounded border border-[#173f35] text-[#173f35] text-xs font-semibold uppercase tracking-[0.1em] inline-flex items-center justify-center hover:bg-[#f5f1e8] transition-colors"
            >
              View full details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

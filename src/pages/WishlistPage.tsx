import { Link } from 'react-router-dom';
import { ArrowRight, Heart } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useDemoStore } from '../context/DemoStoreContext';

export function WishlistPage() {
  const { state, wishlistIds, toggleSavedProduct, addItemToBag } = useDemoStore();
  const savedProducts = state.products.filter((p) => p.active && wishlistIds.includes(p.id));

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6 pb-12 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e9e6df] pb-4">
        <div>
          <p className="text-[10px] font-bold tracking-[0.13em] uppercase text-[#9b7752]">
            Saved for later
          </p>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-[-0.03em] text-[#24221f] mt-0.5">
            Your Wishlist
          </h1>
          <p className="text-xs text-[#77736d] tabular-nums">
            {savedProducts.length} saved product{savedProducts.length === 1 ? '' : 's'}
          </p>
        </div>

        <Link
          to="/shop"
          className="text-xs font-semibold text-[#24221f] hover:text-[#b18b58] inline-flex items-center gap-1"
        >
          <span>Explore catalog</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      {savedProducts.length === 0 ? (
        <div className="border border-[#e9e6df] rounded-[9px] bg-white p-14 text-center space-y-3">
          <Heart className="w-8 h-8 text-[#b18b58] mx-auto" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[#24221f]">Your wishlist is waiting</h2>
          <p className="text-xs text-[#77736d]">
            Save products you love using the heart icon and find them here anytime.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#24221f] text-white text-xs font-semibold rounded-[5px]"
          >
            <span>Explore products</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3.5">
          {savedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={true}
              onToggleWishlist={toggleSavedProduct}
              onQuickAdd={(pid, vid) => addItemToBag(pid, vid, 1)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

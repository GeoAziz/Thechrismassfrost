import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useDemoStore } from '../context/DemoStoreContext';
import { formatKes } from '../lib/demoRepository';
import { PRODUCT_CATEGORIES, type ProductCategory } from '../types/store';

type DiscoveryView = 'all' | 'new' | 'deals' | 'bestsellers';

export function ShopPage() {
  const { state, isBootstrapping, wishlistIds, toggleSavedProduct, addItemToBag } = useDemoStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlCats = searchParams
    .getAll('category')
    .filter((c): c is ProductCategory => PRODUCT_CATEGORIES.includes(c as ProductCategory));
  const urlView = (searchParams.get('view') as DiscoveryView | null) ?? 'all';
  const urlQuery = searchParams.get('q') ?? '';
  const urlInStock = searchParams.get('inStock') === '1';
  const urlSort = searchParams.get('sort') as 'featured' | 'newest' | 'price_asc' | 'price_desc' | null;

  const [selectedCats, setSelectedCats] = useState<ProductCategory[]>(urlCats);
  const [viewMode, setViewMode] = useState<DiscoveryView>(
    ['all', 'new', 'deals', 'bestsellers'].includes(urlView) ? urlView : 'all',
  );
  const [searchQuery, setSearchQuery] = useState(urlQuery);
  const [minPrice, setMinPrice] = useState(searchParams.get('min') ?? '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max') ?? '');
  const [inStockOnly, setInStockOnly] = useState(urlInStock);
  const [sortBy, setSortBy] = useState<'featured' | 'newest' | 'price_asc' | 'price_desc'>(
    urlSort && ['featured', 'newest', 'price_asc', 'price_desc'].includes(urlSort)
      ? urlSort
      : 'featured',
  );
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const paramCats = searchParams
      .getAll('category')
      .filter((c): c is ProductCategory => PRODUCT_CATEGORIES.includes(c as ProductCategory));
    const paramView = searchParams.get('view') as DiscoveryView | null;
    const paramQ = searchParams.get('q') ?? '';
    const paramMin = searchParams.get('min') ?? '';
    const paramMax = searchParams.get('max') ?? '';
    const paramInStock = searchParams.get('inStock') === '1';
    const paramSort = searchParams.get('sort') as
      | 'featured'
      | 'newest'
      | 'price_asc'
      | 'price_desc'
      | null;
    setSelectedCats(paramCats);
    setViewMode(
      paramView && ['all', 'new', 'deals', 'bestsellers'].includes(paramView) ? paramView : 'all',
    );
    setSearchQuery(paramQ);
    setMinPrice(paramMin);
    setMaxPrice(paramMax);
    setInStockOnly(paramInStock);
    setSortBy(
      paramSort && ['featured', 'newest', 'price_asc', 'price_desc'].includes(paramSort)
        ? paramSort
        : 'featured',
    );
  }, [searchParams]);

  const updateUrlParams = (updates: {
    cats?: ProductCategory[];
    q?: string;
    min?: string;
    max?: string;
    inStock?: boolean;
    sort?: 'featured' | 'newest' | 'price_asc' | 'price_desc';
    view?: DiscoveryView;
  }) => {
    const params = new URLSearchParams(searchParams);
    if (updates.cats !== undefined) {
      params.delete('category');
      updates.cats.forEach((c) => params.append('category', c));
    }
    if (updates.q !== undefined) {
      if (updates.q.trim()) params.set('q', updates.q.trim());
      else params.delete('q');
    }
    if (updates.min !== undefined) {
      if (updates.min) params.set('min', updates.min);
      else params.delete('min');
    }
    if (updates.max !== undefined) {
      if (updates.max) params.set('max', updates.max);
      else params.delete('max');
    }
    if (updates.inStock !== undefined) {
      if (updates.inStock) params.set('inStock', '1');
      else params.delete('inStock');
    }
    if (updates.sort !== undefined) {
      if (updates.sort !== 'featured') params.set('sort', updates.sort);
      else params.delete('sort');
    }
    if (updates.view !== undefined) {
      if (updates.view !== 'all') params.set('view', updates.view);
      else params.delete('view');
    }
    setSearchParams(params, { replace: true });
  };

  const toggleCategory = (cat: ProductCategory) => {
    const next = selectedCats.includes(cat)
      ? selectedCats.filter((c) => c !== cat)
      : [...selectedCats, cat];
    setSelectedCats(next);
    updateUrlParams({ cats: next });
  };

  const setView = (nextView: DiscoveryView) => {
    setViewMode(nextView);
    updateUrlParams({ view: nextView });
  };

  const clearFilters = () => {
    setSelectedCats([]);
    setViewMode('all');
    setSearchQuery('');
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setSortBy('featured');
    setSearchParams({}, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const minVal = minPrice ? Math.max(0, Number(minPrice)) : 0;
    const maxVal = maxPrice ? Math.max(minVal, Number(maxPrice)) : Number.POSITIVE_INFINITY;

    let list = state.products.filter((p) => p.active);

    if (selectedCats.length > 0) {
      list = list.filter((p) => selectedCats.includes(p.category));
    }

    if (viewMode === 'deals') {
      list = list.filter((p) =>
        p.variants.some((v) => v.compareAtPriceKes && v.compareAtPriceKes > v.priceKes),
      );
    }

    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.variants.some((v) => v.sku.toLowerCase().includes(q)),
      );
    }

    list = list.filter((p) => {
      const pMin = Math.min(...p.variants.map((v) => v.priceKes));
      return pMin >= minVal && pMin <= maxVal;
    });

    if (inStockOnly) {
      list = list.filter((p) => p.variants.some((v) => v.stock > 0));
    }

    const sorted = [...list].sort((a, b) => {
      const aMin = Math.min(...a.variants.map((v) => v.priceKes));
      const bMin = Math.min(...b.variants.map((v) => v.priceKes));
      if (sortBy === 'price_asc') return aMin - bMin;
      if (sortBy === 'price_desc') return bMin - aMin;
      if (sortBy === 'newest' || (sortBy === 'featured' && viewMode === 'new')) {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === 'featured' && viewMode === 'bestsellers') {
        return Number(b.featured) - Number(a.featured);
      }
      return Number(b.featured) - Number(a.featured);
    });

    return sorted;
  }, [state.products, selectedCats, viewMode, searchQuery, minPrice, maxPrice, inStockOnly, sortBy]);

  const pageHeading = searchQuery.trim()
    ? `Search results for “${searchQuery.trim()}”`
    : minPrice || maxPrice
      ? minPrice && maxPrice
        ? `Gift ideas from ${formatKes(Number(minPrice))} to ${formatKes(Number(maxPrice))}`
        : maxPrice
          ? `Gift ideas under ${formatKes(Number(maxPrice))}`
          : `Gift ideas from ${formatKes(Number(minPrice))}`
      : selectedCats.length === 1
      ? selectedCats[0]
      : {
          all: 'Shop All Categories',
          new: 'New Arrivals',
          deals: 'Top Deals',
          bestsellers: 'Featured Picks',
        }[viewMode];

  const filterPanel = (
    <div className="border border-[#e9e6df] rounded-[9px] p-4 bg-white space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[13px] font-bold text-[#24221f]">Filters</h3>
        <button
          type="button"
          onClick={clearFilters}
          className="text-[11px] font-semibold text-[#b18b58] hover:underline cursor-pointer"
        >
          Clear all
        </button>
      </div>

      <div className="border-t border-[#e9e6df] pt-3 space-y-2">
        <h4 className="text-[11px] font-bold text-[#24221f]">Categories</h4>
        <div className="space-y-1.5">
          {PRODUCT_CATEGORIES.map((category) => (
            <label
              key={category}
              className="flex items-center gap-2 text-xs text-[#24221f] cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedCats.includes(category)}
                onChange={() => toggleCategory(category)}
                className="accent-[#24221f] rounded"
              />
              <span>{category}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="border-t border-[#e9e6df] pt-3 space-y-2">
        <h4 className="text-[11px] font-bold text-[#24221f]">Price range (KES)</h4>
        <div className="flex gap-2">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              updateUrlParams({ min: e.target.value });
            }}
            placeholder="Min"
            aria-label="Minimum KES price"
            className="w-1/2 min-h-11 sm:min-h-0 px-2.5 py-1.5 text-base sm:text-xs border border-[#e9e6df] rounded bg-white tabular-nums"
          />
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              updateUrlParams({ max: e.target.value });
            }}
            placeholder="Max"
            aria-label="Maximum KES price"
            className="w-1/2 min-h-11 sm:min-h-0 px-2.5 py-1.5 text-base sm:text-xs border border-[#e9e6df] rounded bg-white tabular-nums"
          />
        </div>
      </div>

      <div className="border-t border-[#e9e6df] pt-3 space-y-2">
        <h4 className="text-[11px] font-bold text-[#24221f]">Availability</h4>
        <label className="flex items-center gap-2 text-xs text-[#24221f] cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => {
              setInStockOnly(e.target.checked);
              updateUrlParams({ inStock: e.target.checked });
            }}
            className="accent-[#24221f] rounded"
          />
          <span>In stock only</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6 pb-12 space-y-5">
      {/* Page Title & Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold tracking-[0.13em] uppercase text-[#9b7752]">
            Discover TheChrismassFrost · Prices in KES
          </p>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-[-0.03em] text-[#24221f] mt-0.5">
            {pageHeading}
          </h1>
          <p className="text-xs text-[#77736d] tabular-nums">
            {isBootstrapping && filteredProducts.length === 0
              ? 'Loading catalog…'
              : `${filteredProducts.length} products available`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-60 min-w-[180px]">
            <Search
              className="w-4 h-4 text-[#77736d] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                updateUrlParams({ q: e.target.value });
              }}
              placeholder="Filter catalog or SKU..."
              aria-label="Filter catalog or SKU"
              className="w-full min-h-11 sm:min-h-0 pl-9 pr-3 py-2 text-base sm:text-xs bg-white border border-[#dedbd4] rounded-[5px]"
            />
          </div>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            aria-expanded={mobileFiltersOpen}
            aria-controls="mobile-filter-panel"
            className="lg:hidden inline-flex min-h-11 items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#dedbd4] rounded-[5px] bg-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-offset-2"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              Filters
              {selectedCats.length + (minPrice || maxPrice ? 1 : 0) + (inStockOnly ? 1 : 0) > 0
                ? ` (${selectedCats.length + (minPrice || maxPrice ? 1 : 0) + (inStockOnly ? 1 : 0)})`
                : ''}
            </span>
          </button>

          <label className="text-xs text-[#77736d] flex items-center gap-2">
            <span>Sort by</span>
            <select
              value={sortBy}
              onChange={(e) => {
                const next = e.target.value as typeof sortBy;
                setSortBy(next);
                updateUrlParams({ sort: next });
              }}
              aria-label="Sort products"
              className="min-h-11 sm:min-h-0 px-3 py-2 text-base sm:text-xs bg-white border border-[#dedbd4] rounded-[5px] text-[#24221f]"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </select>
          </label>
        </div>
      </div>

      {(selectedCats.length > 0 || minPrice || maxPrice || inStockOnly || searchQuery) && (
        <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
          {selectedCats.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => toggleCategory(cat)}
              aria-label={`Remove ${cat} filter`}
              className="inline-flex min-h-9 items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#f5f2eb] border border-[#e9e6df] text-[11px] font-medium text-[#24221f] hover:bg-[#eee9df] cursor-pointer"
            >
              <span>{cat}</span>
              <X className="w-3 h-3" aria-hidden="true" />
            </button>
          ))}
          {(minPrice || maxPrice) && (
            <button
              type="button"
              onClick={() => {
                setMinPrice('');
                setMaxPrice('');
                updateUrlParams({ min: '', max: '' });
              }}
              aria-label="Remove price range filter"
              className="inline-flex min-h-9 items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#f5f2eb] border border-[#e9e6df] text-[11px] font-medium text-[#24221f] hover:bg-[#eee9df] cursor-pointer tabular-nums"
            >
              <span>
                {minPrice && maxPrice
                  ? `${formatKes(Number(minPrice))}–${formatKes(Number(maxPrice))}`
                  : minPrice
                    ? `From ${formatKes(Number(minPrice))}`
                    : `Up to ${formatKes(Number(maxPrice))}`}
              </span>
              <X className="w-3 h-3" aria-hidden="true" />
            </button>
          )}
          {inStockOnly && (
            <button
              type="button"
              onClick={() => {
                setInStockOnly(false);
                updateUrlParams({ inStock: false });
              }}
              aria-label="Remove in stock only filter"
              className="inline-flex min-h-9 items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#f5f2eb] border border-[#e9e6df] text-[11px] font-medium text-[#24221f] hover:bg-[#eee9df] cursor-pointer"
            >
              <span>In stock only</span>
              <X className="w-3 h-3" aria-hidden="true" />
            </button>
          )}
          {searchQuery.trim() && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                updateUrlParams({ q: '' });
              }}
              aria-label="Remove search filter"
              className="inline-flex min-h-9 items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#f5f2eb] border border-[#e9e6df] text-[11px] font-medium text-[#24221f] hover:bg-[#eee9df] cursor-pointer"
            >
              <span>Search: “{searchQuery.trim()}”</span>
              <X className="w-3 h-3" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {mobileFiltersOpen && (
        <div id="mobile-filter-panel" className="lg:hidden">
          {filterPanel}
        </div>
      )}

      {/* Listing Grid with Sidebar Filters */}
      <div className="grid grid-cols-1 lg:grid-cols-[215px_1fr] gap-6 items-start">
        <aside className="hidden lg:block sticky top-32">{filterPanel}</aside>

        <div>
          {filteredProducts.length === 0 ? (
            <div className="border border-[#e9e6df] rounded-[9px] bg-white p-14 text-center space-y-3">
              <h2 className="text-lg font-bold text-[#24221f]">No products found</h2>
              <p className="text-xs text-[#77736d]">Try changing your search or filters.</p>
              <button
                type="button"
                onClick={clearFilters}
                className="px-4 py-2 bg-[#24221f] text-white text-xs font-semibold rounded-[5px] cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={toggleSavedProduct}
                  onQuickAdd={(pid, vid) => addItemToBag(pid, vid, 1)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

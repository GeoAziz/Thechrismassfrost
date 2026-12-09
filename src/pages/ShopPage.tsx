import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { QuickViewModal } from '../components/QuickViewModal';
import { useDemoStore } from '../context/DemoStoreContext';
import { formatKes } from '../lib/demoRepository';
import { PRODUCT_CATEGORIES, type Product, type ProductCategory } from '../types/store';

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
  const urlSort = searchParams.get('sort') as
    | 'featured'
    | 'newest'
    | 'price_asc'
    | 'price_desc'
    | null;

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
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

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

  const activeProducts = useMemo(
    () => state.products.filter((p) => p.active),
    [state.products],
  );

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const cat of PRODUCT_CATEGORIES) {
      map[cat] = activeProducts.filter((p) => p.category === cat).length;
    }
    return map;
  }, [activeProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const minVal = minPrice ? Math.max(0, Number(minPrice)) : 0;
    const maxVal = maxPrice ? Math.max(minVal, Number(maxPrice)) : Number.POSITIVE_INFINITY;

    let list = activeProducts;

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

    return [...list].sort((a, b) => {
      const aMin = Math.min(...a.variants.map((v) => v.priceKes));
      const bMin = Math.min(...b.variants.map((v) => v.priceKes));
      if (sortBy === 'price_asc') return aMin - bMin;
      if (sortBy === 'price_desc') return bMin - aMin;
      if (sortBy === 'newest' || (sortBy === 'featured' && viewMode === 'new')) {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return Number(b.featured) - Number(a.featured);
    });
  }, [activeProducts, selectedCats, viewMode, searchQuery, minPrice, maxPrice, inStockOnly, sortBy]);

  const activeFilterCount =
    selectedCats.length +
    (viewMode !== 'all' ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0) +
    (minPrice ? 1 : 0) +
    (maxPrice ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  const pageHeading = searchQuery.trim()
    ? `Search results for “${searchQuery.trim()}”`
    : minPrice || maxPrice
      ? minPrice && maxPrice
        ? `Gifts from ${formatKes(Number(minPrice))} to ${formatKes(Number(maxPrice))}`
        : maxPrice
          ? `Gifts under ${formatKes(Number(maxPrice))}`
          : `Gifts from ${formatKes(Number(minPrice))}`
      : selectedCats.length === 1
        ? selectedCats[0]
        : {
            all: 'Shop the Collection',
            new: 'New Arrivals',
            deals: 'Seasonal Deals',
            bestsellers: 'Featured Picks',
          }[viewMode];

  const filterPanel = (
    <div className="border border-[#e5dfd2] rounded bg-white p-5 space-y-5">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-serif text-2xl font-medium text-[#173f35]">Refine</h3>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-semibold text-[#762d3d] underline hover:text-[#173f35] min-h-9 inline-flex items-center cursor-pointer"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Discovery Views */}
      <div className="border-t border-[#e5dfd2] pt-4 space-y-2">
        <strong className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#173f35]">
          Edit
        </strong>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'new', label: 'New' },
              { id: 'deals', label: 'On Offer' },
              { id: 'bestsellers', label: 'Featured' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`min-h-9 px-3 rounded text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === item.id
                  ? 'bg-[#173f35] text-white'
                  : 'bg-[#f5f1e8] text-[#173f35] hover:bg-[#ede6d8]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div className="border-t border-[#e5dfd2] pt-4">
        <strong className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#173f35] mb-2">
          Categories
        </strong>
        <div className="space-y-0.5">
          {PRODUCT_CATEGORIES.map((category) => {
            const count = categoryCounts[category] ?? 0;
            return (
              <label
                key={category}
                className={`flex items-center gap-2.5 min-h-11 text-[13px] text-[#4a554e] cursor-pointer ${
                  count === 0 ? 'opacity-50' : ''
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedCats.includes(category)}
                  onChange={() => toggleCategory(category)}
                  className="w-4 h-4 accent-[#173f35] rounded shrink-0"
                />
                <span className="flex-1">{category}</span>
                <span className="text-xs text-[#677068] tabular-nums">{count}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="border-t border-[#e5dfd2] pt-4 space-y-2">
        <strong className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#173f35]">
          Price range (KES)
        </strong>
        <div className="grid grid-cols-2 gap-2">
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
            className="w-full min-h-11 px-3 text-base sm:text-xs border border-[#e5dfd2] rounded bg-white tabular-nums focus:border-[#b89555] outline-none"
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
            className="w-full min-h-11 px-3 text-base sm:text-xs border border-[#e5dfd2] rounded bg-white tabular-nums focus:border-[#b89555] outline-none"
          />
        </div>
      </div>

      {/* Availability */}
      <div className="border-t border-[#e5dfd2] pt-4">
        <label className="flex items-center gap-2.5 min-h-11 text-[13px] text-[#4a554e] cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => {
              setInStockOnly(e.target.checked);
              updateUrlParams({ inStock: e.target.checked });
            }}
            className="w-4 h-4 accent-[#173f35] rounded shrink-0"
          />
          <span>In stock only</span>
        </label>
      </div>
    </div>
  );

  return (
    <div>
      {/* Editorial Shop Hero */}
      <section className="bg-[#f5f1e8] px-6 py-10 text-center border-b border-[#e5dfd2]">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b89555]">
          TheChrismassFrost Catalog
        </span>
        <h1 className="font-serif font-normal text-[clamp(34px,4.5vw,52px)] leading-[1.06] text-[#173f35] mt-2 mb-2">
          {pageHeading}
        </h1>
        <p className="max-w-[560px] mx-auto text-sm text-[#4a554e]">
          Thoughtful gifts, home pieces, and festive essentials in KES with delivery across Kenya.
        </p>
      </section>

      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="max-w-[1280px] mx-auto px-5 sm:px-7 pt-5 text-xs text-[#677068] flex items-center gap-1.5"
      >
        <Link to="/" className="text-[#173f35] font-medium hover:text-[#762d3d]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span>Shop</span>
      </nav>

      {/* Main Shop Layout */}
      <div className="max-w-[1280px] mx-auto px-5 sm:px-7 pt-6 pb-16 grid grid-cols-1 lg:grid-cols-[255px_1fr] gap-8 items-start">
        {/* Desktop Filters */}
        <aside className="hidden lg:block sticky top-28">{filterPanel}</aside>

        {/* Results Column */}
        <div className="min-w-0">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 text-xs text-[#677068]">
            <div className="flex items-center gap-2.5 flex-wrap">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                aria-expanded={mobileFiltersOpen}
                className="lg:hidden inline-flex items-center gap-2 min-h-11 px-4 rounded border border-[#173f35] bg-white text-[#173f35] text-xs font-semibold uppercase tracking-[0.08em]"
              >
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="bg-[#762d3d] text-white rounded-full text-[11px] font-bold min-w-5 h-5 px-1.5 inline-flex items-center justify-center tabular-nums">
                    {activeFilterCount}
                  </span>
                )}
              </button>
              <span className="tabular-nums font-medium">
                Showing <strong className="text-[#173f35]">{filteredProducts.length}</strong>{' '}
                {filteredProducts.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#677068] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    updateUrlParams({ q: e.target.value });
                  }}
                  placeholder="Filter results…"
                  aria-label="Filter catalog results"
                  className="min-h-11 pl-8 pr-3 border border-[#e5dfd2] rounded bg-white text-base sm:text-xs text-[#1e2722] outline-none focus:border-[#b89555] w-44 sm:w-52"
                />
              </div>
              <select
                value={sortBy}
                onChange={(e) => {
                  const val = e.target.value as typeof sortBy;
                  setSortBy(val);
                  updateUrlParams({ sort: val });
                }}
                aria-label="Sort products"
                className="min-h-11 px-3 border border-[#e5dfd2] rounded bg-white text-base sm:text-xs text-[#1e2722] outline-none focus:border-[#b89555]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="newest">Sort: Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Dismissible Active Filter Chips */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-5">
              {selectedCats.map((cat) => (
                <span
                  key={cat}
                  className="inline-flex items-center gap-1 min-h-10 bg-[#f5f1e8] border border-[#e5dfd2] rounded-full pl-3.5 pr-1 text-xs font-medium text-[#173f35]"
                >
                  {cat}
                  <button
                    type="button"
                    aria-label={`Remove ${cat} filter`}
                    onClick={() => toggleCategory(cat)}
                    className="w-8 h-8 rounded-full inline-flex items-center justify-center text-[#762d3d] hover:bg-[#762d3d]/10 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
              {viewMode !== 'all' && (
                <span className="inline-flex items-center gap-1 min-h-10 bg-[#f5f1e8] border border-[#e5dfd2] rounded-full pl-3.5 pr-1 text-xs font-medium text-[#173f35]">
                  Edit: {viewMode}
                  <button
                    type="button"
                    aria-label="Clear edit filter"
                    onClick={() => setView('all')}
                    className="w-8 h-8 rounded-full inline-flex items-center justify-center text-[#762d3d] hover:bg-[#762d3d]/10 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              )}
              {(minPrice || maxPrice) && (
                <span className="inline-flex items-center gap-1 min-h-10 bg-[#f5f1e8] border border-[#e5dfd2] rounded-full pl-3.5 pr-1 text-xs font-medium text-[#173f35]">
                  Price: {minPrice ? formatKes(Number(minPrice)) : '0'} –{' '}
                  {maxPrice ? formatKes(Number(maxPrice)) : 'Any'}
                  <button
                    type="button"
                    aria-label="Clear price filter"
                    onClick={() => {
                      setMinPrice('');
                      setMaxPrice('');
                      updateUrlParams({ min: '', max: '' });
                    }}
                    className="w-8 h-8 rounded-full inline-flex items-center justify-center text-[#762d3d] hover:bg-[#762d3d]/10 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              )}
              {inStockOnly && (
                <span className="inline-flex items-center gap-1 min-h-10 bg-[#f5f1e8] border border-[#e5dfd2] rounded-full pl-3.5 pr-1 text-xs font-medium text-[#173f35]">
                  In stock only
                  <button
                    type="button"
                    aria-label="Clear in stock filter"
                    onClick={() => {
                      setInStockOnly(false);
                      updateUrlParams({ inStock: false });
                    }}
                    className="w-8 h-8 rounded-full inline-flex items-center justify-center text-[#762d3d] hover:bg-[#762d3d]/10 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              )}
            </div>
          )}

          {/* Product Grid */}
          {isBootstrapping && filteredProducts.length === 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="aspect-[4/5] rounded bg-[#efeae0] animate-pulse" />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-14 px-6 bg-[#f5f1e8] rounded border border-[#e5dfd2]">
              <h2 className="font-serif text-3xl text-[#173f35] mb-2">No products found</h2>
              <p className="text-sm text-[#677068] max-w-md mx-auto mb-5">
                Try adjusting your search or clearing active filters to explore the full festive
                collection.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="min-h-11 px-6 rounded bg-[#173f35] text-white text-xs font-semibold uppercase tracking-[0.1em] hover:bg-[#244e42] cursor-pointer"
              >
                Reset all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={toggleSavedProduct}
                  onQuickAdd={(productId, variantId) => addItemToBag(productId, variantId, 1)}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-[#102b24]/45 backdrop-blur-[2px] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="w-[min(88vw,360px)] h-full bg-[#fffdf8] border-r border-[#e5dfd2] flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#e5dfd2]">
              <h3 className="font-serif text-2xl font-medium text-[#173f35]">Refine your edit</h3>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="w-11 h-11 rounded-full inline-flex items-center justify-center text-[#173f35] hover:bg-[#f5f1e8]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">{filterPanel}</div>
            <div className="border-t border-[#e5dfd2] bg-[#f5f1e8] p-4">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full min-h-11 rounded bg-[#173f35] text-white text-xs font-semibold uppercase tracking-[0.1em]"
              >
                Show {filteredProducts.length} results
              </button>
            </div>
          </div>
        </div>
      )}

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToBag={(productId, variantId) => addItemToBag(productId, variantId, 1)}
      />
    </div>
  );
}

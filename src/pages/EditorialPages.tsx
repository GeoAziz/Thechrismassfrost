import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, Gift, Sparkles, Tag } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { QuickViewModal } from '../components/QuickViewModal';
import { useDemoStore } from '../context/DemoStoreContext';
import { formatKes } from '../lib/demoRepository';
import { apiRequest } from '../services/apiClient';
import type { Product } from '../types/store';

interface CollectionMeta {
  id?: string;
  slug: string;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  productIds?: string[];
  categories?: string[];
}

const CURATED_COLLECTIONS: CollectionMeta[] = [
  {
    slug: 'christmas-home',
    eyebrow: 'The Christmas home',
    title: 'Gather close. Make memories.',
    description:
      'Warm throws, ceramic carafes, gourmet treats, and table pieces that turn December evenings into heirloom rituals.',
    image:
      'https://images.unsplash.com/photo-1511268011861-691ed210aae8?auto=format&fit=crop&w=1100&q=80',
    categories: ['Home & Living', 'Groceries'],
  },
  {
    slug: 'thoughtful-giving',
    eyebrow: 'The art of giving',
    title: 'It’s the thought that makes it.',
    description:
      'Curated hampers, botanical skincare, and keepsake gifts wrapped in signature ribbon and ready for Nairobi dispatch.',
    image:
      'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=80',
    categories: ['Beauty', 'Fashion', 'Groceries'],
  },
  {
    slug: 'modern-essentials',
    eyebrow: 'Everyday elevation',
    title: 'Clever tech & timeless craft.',
    description:
      'Practical gadgets, active gear, and thoughtful upgrades they will reach for long after the season ends.',
    image:
      'https://images.unsplash.com/photo-1545048702-79362596cdc9?auto=format&fit=crop&w=900&q=80',
    categories: ['Electronics', 'Fashion', 'Sports'],
  },
];

const RECIPIENTS = [
  { id: 'her', label: 'For her', sub: 'Beauty, fashion & cosy home', categories: ['Beauty', 'Fashion', 'Home & Living'] },
  { id: 'him', label: 'For him', sub: 'Tech, fashion & active gear', categories: ['Electronics', 'Fashion', 'Sports'] },
  { id: 'family', label: 'For family', sub: 'Home comforts & gourmet treats', categories: ['Home & Living', 'Groceries'] },
  { id: 'active', label: 'For active & tech', sub: 'Sports, fitness & smart gadgets', categories: ['Sports', 'Electronics'] },
];

const BUDGETS = [
  { id: 'under2000', label: 'Under KSh 2,000', sub: 'Stocking fillers & little joys', min: 0, max: 2000 },
  { id: '2000to5000', label: 'KSh 2,000 – 5,000', sub: 'Considered signature gifts', min: 2000, max: 5000 },
  { id: 'over5000', label: 'KSh 5,000+', sub: 'Statement hampers & keepsakes', min: 5000, max: Infinity },
];

function PageHero({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <section className="bg-[#f5f1e8] px-6 py-12 sm:py-14 text-center border-b border-[#e5dfd2]">
      <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b89555]">
        {eyebrow}
      </span>
      <h1 className="font-serif font-normal text-[clamp(36px,4.8vw,56px)] leading-[1.06] text-[#173f35] mt-3 mb-3.5">
        {title}
      </h1>
      <p className="max-w-[640px] mx-auto text-[#4a554e] leading-[1.75] text-[15px]">
        {description}
      </p>
    </section>
  );
}

export function GiftsPage() {
  const { state, wishlistIds, toggleSavedProduct, addItemToBag } = useDemoStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const selectedRecipient = searchParams.get('recipient') ?? '';
  const selectedBudget = searchParams.get('budget') ?? '';

  const activeProducts = useMemo(
    () => state.products.filter((p) => p.active),
    [state.products],
  );

  const filteredProducts = useMemo(() => {
    const rec = RECIPIENTS.find((r) => r.id === selectedRecipient);
    const bud = BUDGETS.find((b) => b.id === selectedBudget);

    return activeProducts.filter((product) => {
      const price = product.variants[0]?.priceKes ?? 0;
      const matchesRec = !rec || rec.categories.includes(product.category);
      const matchesBud = !bud || (price >= bud.min && price <= bud.max);
      return matchesRec && matchesBud;
    });
  }, [activeProducts, selectedRecipient, selectedBudget]);

  const toggleParam = (key: 'recipient' | 'budget', value: string) => {
    const next = new URLSearchParams(searchParams);
    if (next.get(key) === value) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  return (
    <div>
      <PageHero
        eyebrow="The Gift Finder"
        title="Find something truly thoughtful."
        description="Filter our festive edit by who you’re celebrating or the budget you have in mind. Every order can be delivered across Kenya."
      />

      <div className="max-w-[1280px] mx-auto px-5 sm:px-7 py-10 space-y-10">
        {/* Recipient Selector */}
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#173f35] mb-4">
            1. Who are you shopping for?
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {RECIPIENTS.map((rec) => {
              const active = selectedRecipient === rec.id;
              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => toggleParam('recipient', rec.id)}
                  className={`text-left p-5 rounded border transition-all cursor-pointer ${
                    active
                      ? 'border-2 border-[#173f35] bg-[#fcfaf4] shadow-sm'
                      : 'border-[#e5dfd2] bg-white hover:border-[#b89555]'
                  }`}
                >
                  <strong className="block font-serif text-2xl font-medium text-[#173f35]">
                    {rec.label}
                  </strong>
                  <span className="block text-xs text-[#677068] mt-1">{rec.sub}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Budget Selector */}
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#173f35] mb-4">
            2. Choose a budget
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {BUDGETS.map((bud) => {
              const active = selectedBudget === bud.id;
              return (
                <button
                  key={bud.id}
                  type="button"
                  onClick={() => toggleParam('budget', bud.id)}
                  className={`text-left p-5 rounded border transition-all cursor-pointer ${
                    active
                      ? 'border-2 border-[#173f35] bg-[#fcfaf4] shadow-sm'
                      : 'border-[#e5dfd2] bg-white hover:border-[#b89555]'
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-[#f5f1e8] text-[#b89555] inline-flex items-center justify-center mb-3">
                    <Gift className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <strong className="block font-serif text-2xl font-medium text-[#173f35]">
                    {bud.label}
                  </strong>
                  <span className="block text-xs text-[#677068] mt-1">{bud.sub}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Results */}
        <div>
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <h2 className="font-serif text-3xl text-[#173f35]">
                Curated matches ({filteredProducts.length})
              </h2>
              {(selectedRecipient || selectedBudget) && (
                <button
                  type="button"
                  onClick={() => setSearchParams({})}
                  className="text-xs font-semibold text-[#762d3d] underline mt-1 cursor-pointer"
                >
                  Clear gift filters
                </button>
              )}
            </div>
            <Link
              to="/shop"
              className="text-xs font-semibold uppercase tracking-[0.1em] text-[#173f35] hover:text-[#762d3d]"
            >
              Browse full catalog →
            </Link>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-14 px-6 bg-[#f5f1e8] rounded border border-[#e5dfd2]">
              <h3 className="font-serif text-3xl text-[#173f35] mb-2">
                No exact matches for that combination
              </h3>
              <p className="text-sm text-[#677068] mb-5">
                Try clearing one of your filters to see more festive gift ideas.
              </p>
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="min-h-11 px-6 rounded bg-[#173f35] text-white text-xs font-semibold uppercase tracking-[0.1em] cursor-pointer"
              >
                Reset gift finder
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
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

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToBag={(productId, variantId) => addItemToBag(productId, variantId, 1)}
      />
    </div>
  );
}

export function CollectionsPage() {
  const { slug } = useParams();
  const { state, wishlistIds, toggleSavedProduct, addItemToBag } = useDemoStore();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [collections, setCollections] = useState<CollectionMeta[]>(CURATED_COLLECTIONS);

  useEffect(() => {
    let active = true;
    apiRequest<{ collections: CollectionMeta[] }>('/api/collections')
      .then((res) => {
        if (active && res.ok && Array.isArray(res.data.collections) && res.data.collections.length > 0) {
          setCollections(res.data.collections);
        }
      })
      .catch(() => {
        // Fallback to CURATED_COLLECTIONS when running without live API
      });
    return () => {
      active = false;
    };
  }, []);

  const activeProducts = state.products.filter((p) => p.active);
  const activeCollection = slug
    ? collections.find((c) => c.slug === slug) ?? collections[0]
    : null;

  if (activeCollection) {
    const items =
      Array.isArray(activeCollection.productIds) && activeCollection.productIds.length > 0
        ? activeCollection.productIds
            .map((id) => activeProducts.find((p) => p.id === id))
            .filter((p): p is Product => Boolean(p))
        : activeProducts.filter((p) =>
            (activeCollection.categories ?? []).includes(p.category),
          );
    const displayItems = items.length > 0 ? items : activeProducts.slice(0, 8);

    return (
      <div>
        <PageHero
          eyebrow={activeCollection.eyebrow}
          title={activeCollection.title}
          description={activeCollection.description}
        />
        <div className="max-w-[1280px] mx-auto px-5 sm:px-7 py-10">
          <div className="mb-6">
            <Link
              to="/collections"
              className="text-xs font-semibold uppercase tracking-[0.1em] text-[#173f35] hover:text-[#762d3d]"
            >
              ← All collections
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {displayItems.map((product) => (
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
        </div>
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onAddToBag={(productId, variantId) => addItemToBag(productId, variantId, 1)}
        />
      </div>
    );
  }

  return (
    <div>
      <PageHero
        eyebrow="Seasonal Stories"
        title="Curated Collections"
        description="Explore considered edits designed around how we gather, host, and give this December."
      />
      <div className="max-w-[1280px] mx-auto px-5 sm:px-7 py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        {collections.map((col) => (
          <Link
            key={col.slug}
            to={`/collections/${col.slug}`}
            className="group border border-[#e5dfd2] rounded bg-white overflow-hidden flex flex-col hover:-translate-y-1 hover:shadow-[0_12px_32px_rgba(20,42,32,0.08)] hover:border-[#b89555] transition-all"
          >
            <div className="aspect-[4/3] bg-[#f5f1e8] overflow-hidden">
              <img
                src={col.image}
                alt={col.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#b89555]">
                {col.eyebrow}
              </span>
              <h2 className="font-serif text-2xl font-medium text-[#173f35] mt-1.5 mb-2">
                {col.title}
              </h2>
              <p className="text-sm text-[#677068] leading-relaxed mb-4 flex-1">
                {col.description}
              </p>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#762d3d]">
                Explore edit <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function ChristmasPage() {
  const { state, wishlistIds, toggleSavedProduct, addItemToBag } = useDemoStore();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const activeProducts = state.products.filter((p) => p.active);

  return (
    <div>
      <PageHero
        eyebrow="Christmas 2026 Destination"
        title="The Christmas Edit"
        description="Everything you need for a warm, memorable December — from gourmet hampers and candlelit home accents to thoughtful gifts under KSh 2,000."
      />
      <div className="max-w-[1280px] mx-auto px-5 sm:px-7 py-12 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              title: 'Gift Finder',
              desc: 'Match the right gift to every person and budget in seconds.',
              to: '/gifts',
              cta: 'Open gift finder',
            },
            {
              title: 'The Christmas Home',
              desc: 'Warm textiles, ceramics, and table pieces for hosting.',
              to: '/collections/christmas-home',
              cta: 'Explore home edit',
            },
            {
              title: 'Seasonal Offers',
              desc: 'Active festive promo codes and limited-time price drops.',
              to: '/offers',
              cta: 'View offers',
            },
          ].map((tile) => (
            <div
              key={tile.title}
              className="p-7 rounded border border-[#e5dfd2] bg-[#f5f1e8] flex flex-col"
            >
              <Sparkles className="w-5 h-5 text-[#b89555] mb-3" aria-hidden="true" />
              <h2 className="font-serif text-3xl text-[#173f35] mb-2">{tile.title}</h2>
              <p className="text-sm text-[#4a554e] leading-relaxed mb-5 flex-1">{tile.desc}</p>
              <Link
                to={tile.to}
                className="self-start inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#173f35] hover:text-[#762d3d]"
              >
                {tile.cta} <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>

        <div>
          <h2 className="font-serif text-3xl text-[#173f35] mb-6 text-center">
            Featured Christmas Picks
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {activeProducts.slice(0, 8).map((product) => (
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
        </div>
      </div>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToBag={(productId, variantId) => addItemToBag(productId, variantId, 1)}
      />
    </div>
  );
}

export function OffersPage() {
  const { state, wishlistIds, toggleSavedProduct, addItemToBag, applyCoupon } = useDemoStore();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const today = new Date().toISOString().slice(0, 10);
  const activeCoupons = state.coupons.filter((c) => c.active && c.expiresAt >= today);
  const discountedProducts = state.products.filter(
    (p) =>
      p.active &&
      p.variants.some(
        (v) => typeof v.compareAtPriceKes === 'number' && v.compareAtPriceKes > v.priceKes,
      ),
  );

  return (
    <div>
      <PageHero
        eyebrow="Seasonal Savings"
        title="Christmas Offers & Promo Codes"
        description="Apply an active festive code to your bag or shop our current seasonal price drops."
      />

      <div className="max-w-[1280px] mx-auto px-5 sm:px-7 py-12 space-y-12">
        {activeCoupons.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {activeCoupons.map((coupon) => (
              <div
                key={coupon.id}
                className="p-7 rounded border border-[#e5dfd2] bg-[#f5f1e8] flex flex-col"
              >
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#762d3d] mb-2">
                  <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                  Promo Code
                </div>
                <h2 className="font-serif text-3xl text-[#173f35] mb-2">
                  {coupon.discountType === 'percent'
                    ? `${coupon.discountValue}% off`
                    : `${formatKes(coupon.discountValue)} off`}
                </h2>
                <p className="text-sm text-[#4a554e] mb-5 flex-1">
                  Valid on orders from {formatKes(coupon.minOrderKes)} until {coupon.expiresAt}.
                </p>
                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#dcd5c7]">
                  <code className="px-3 py-1.5 rounded bg-[#173f35] text-white text-xs font-bold tracking-wider">
                    {coupon.code}
                  </code>
                  <button
                    type="button"
                    onClick={() => applyCoupon(coupon.code)}
                    className="min-h-10 px-4 rounded border border-[#173f35] text-[#173f35] text-xs font-semibold uppercase tracking-[0.08em] hover:bg-[#173f35] hover:text-white transition-colors cursor-pointer"
                  >
                    Apply to bag
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div>
          <h2 className="font-serif text-3xl text-[#173f35] mb-6">
            Seasonal Price Drops ({discountedProducts.length})
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {discountedProducts.map((product) => (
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
        </div>
      </div>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToBag={(productId, variantId) => addItemToBag(productId, variantId, 1)}
      />
    </div>
  );
}

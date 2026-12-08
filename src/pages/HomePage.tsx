import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Gift,
  ShieldCheck,
  Snowflake,
} from 'lucide-react';
import heroLifestyleImg from '../assets/images/novella_hero_lifestyle_1796488603390.jpg';
import newsletterProductImg from '../assets/images/product_kisii_carafe_1796488602636.jpg';
import { ProductArtwork } from '../components/ProductArtwork';
import { ProductCard } from '../components/ProductCard';
import { useDemoStore } from '../context/DemoStoreContext';
import { formatKes } from '../lib/demoRepository';
import { PRODUCT_CATEGORIES } from '../types/store';

const giftGuideGroups = [
  {
    title: 'Shop by recipient',
    links: [
      { label: 'For little ones', detail: 'Toys, books & everyday finds', to: '/shop?category=Baby%20%26%20Kids' },
      { label: 'For home hosts', detail: 'Comforts for a welcoming home', to: '/shop?category=Home%20%26%20Living' },
      { label: 'For tech lovers', detail: 'Useful gadgets & accessories', to: '/shop?category=Electronics' },
    ],
  },
  {
    title: 'Shop by budget',
    links: [
      { label: 'Under KES 2,000', detail: 'Thoughtful little gifts', to: '/shop?max=2000' },
      { label: 'KES 2,000–5,000', detail: 'Lovely gifts with room to choose', to: '/shop?min=2000&max=5000' },
      { label: 'Over KES 5,000', detail: 'A little something extra', to: '/shop?min=5000' },
    ],
  },
  {
    title: 'Shop by gift type',
    links: [
      { label: 'Gourmet gift boxes', detail: 'A Kenyan pantry-inspired treat', to: '/shop?q=gift' },
      { label: 'Home comforts', detail: 'Cosy, useful pieces for home', to: '/shop?category=Home%20%26%20Living' },
      { label: 'Beauty & self-care', detail: 'Little moments of care', to: '/shop?category=Beauty' },
    ],
  },
];

export function HomePage() {
  const {
    state,
    isBootstrapping,
    wishlistIds,
    toggleSavedProduct,
    addItemToBag,
    subscribeNewsletter,
  } = useDemoStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState<string | null>(null);

  const today = new Date().toISOString().slice(0, 10);
  const activeProducts = state.products.filter((product) => product.active);
  const featuredProducts = activeProducts.filter((product) => product.featured).slice(0, 5);
  const christmasCampaign = state.campaigns.find(
    (campaign) =>
      campaign.id === 'camp-christmas' &&
      campaign.active &&
      campaign.startsAt <= today &&
      campaign.endsAt >= today,
  );
  const festiveCoupon = state.coupons.find(
    (coupon) =>
      coupon.code.toUpperCase() === 'FESTIVE10' &&
      coupon.active &&
      coupon.expiresAt >= today,
  );
  const giftBox =
    activeProducts.find((product) => product.slug === 'gourmet-gift-box') ??
    featuredProducts[0] ??
    activeProducts[0];
  const discountedDeals = activeProducts
    .filter((product) =>
      product.variants.some(
        (variant) =>
          typeof variant.compareAtPriceKes === 'number' &&
          variant.compareAtPriceKes > variant.priceKes,
      ),
    )
    .slice(0, 4);
  const seasonalDeals =
    discountedDeals.length > 0
      ? discountedDeals
      : activeProducts.filter((product) => product.featured).slice(0, 4);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) {
      setNewsletterError('Please enter your email address.');
      return;
    }
    setNewsletterError(null);
    subscribeNewsletter(newsletterEmail);
    setNewsletterEmail('');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-3 pb-4 space-y-8">
      <section
        className="relative isolate min-h-[390px] sm:min-h-[420px] overflow-hidden rounded-xl bg-[#173d2d] text-white"
        aria-label="Christmas storefront"
      >
        <div
          className="absolute inset-0 -z-20 bg-cover bg-center opacity-55"
          style={{ backgroundImage: `url(${heroLifestyleImg})` }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#173d2d] via-[#173d2d]/95 to-[#173d2d]/30"
          aria-hidden="true"
        />
        <Snowflake
          className="absolute right-8 top-8 h-8 w-8 text-white/60 sm:right-12 sm:top-10 sm:h-10 sm:w-10"
          aria-hidden="true"
        />
        <div className="relative max-w-[650px] px-6 py-10 sm:px-[7%] sm:py-14">
          <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#f1d5a5]">
            <Gift className="h-4 w-4" aria-hidden="true" />
            The Christmas Edit · Kenya
          </p>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-[-0.035em] text-balance sm:text-6xl">
            Make their Christmas a little more thoughtful.
          </h1>
          <p className="mt-4 max-w-[460px] text-sm leading-relaxed text-white/85 sm:text-base">
            Discover festive finds, gourmet gift boxes, and little ways to make the season feel
            special.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/shop?view=deals"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[#f1d5a5] px-5 text-sm font-bold text-[#173d2d] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#173d2d]"
            >
              Shop the Christmas Edit <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/#christmas-gift-guide"
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-white/60 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#173d2d]"
            >
              Explore the Gift Guide
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="christmas-edit-heading" className="space-y-5">
        <div className="grid gap-4 lg:grid-cols-[1.05fr_.95fr]">
          <div className="relative overflow-hidden rounded-xl bg-[#f5f0e5] p-6 sm:p-8">
            <Snowflake
              className="absolute -right-2 -top-2 h-24 w-24 text-[#d9c9a8]/50"
              aria-hidden="true"
            />
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8d4a3e]">
              A season for giving
            </p>
            <h2
              id="christmas-edit-heading"
              className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-[#24221f] sm:text-3xl"
            >
              {christmasCampaign?.title ?? 'Christmas Edit'}
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#5e5a54]">
              Browse seasonal picks from our curated collection, including festive gifts and
              electronics.
            </p>
            {festiveCoupon && (
              <div className="mt-5 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-[#ded4c2] bg-white/80 px-3 py-2 text-sm text-[#24221f]">
                <span>Use</span>
                <code className="rounded bg-[#173d2d] px-2 py-1 font-bold text-white">
                  {festiveCoupon.code}
                </code>
                <span>
                  for{' '}
                  {festiveCoupon.discountType === 'percent'
                    ? `${festiveCoupon.discountValue}% off`
                    : `${formatKes(festiveCoupon.discountValue)} off`}{' '}
                  orders from {formatKes(festiveCoupon.minOrderKes)}
                </span>
              </div>
            )}
            <p className="mt-2 text-xs text-[#77736d]">
              Enter promo codes in your cart; expiry and eligibility are checked at checkout.
            </p>
            <Link
              to="/shop?category=Electronics&view=deals"
              className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#173d2d] underline decoration-[#b18b58] underline-offset-4 hover:text-[#8d4a3e]"
            >
              Explore seasonal deals <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {giftBox && (
            <div className="grid grid-cols-1 items-stretch gap-3 rounded-xl border border-[#e9e6df] bg-white p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center">
              <div className="space-y-2 px-1 py-2 sm:px-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f5f0e5] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#765832]">
                  <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                  Gift pick
                </span>
                <h3 className="text-xl font-bold text-[#24221f]">{giftBox.name}</h3>
                <p className="text-xs leading-relaxed text-[#77736d]">
                  {giftBox.shortDescription || 'Curated gift selection ready for Kenya-wide delivery.'}
                </p>
              </div>
              <ProductCard
                product={giftBox}
                isWishlisted={wishlistIds.includes(giftBox.id)}
                onToggleWishlist={toggleSavedProduct}
                onQuickAdd={(productId, variantId) => addItemToBag(productId, variantId, 1)}
              />
            </div>
          )}
        </div>

        {seasonalDeals.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#8d4a3e]">
                  Seasonal price drops
                </p>
                <h3 className="mt-1 text-lg font-bold text-[#24221f]">Festive finds on offer</h3>
              </div>
              <Link
                to="/shop?view=deals"
                className="inline-flex min-h-11 shrink-0 items-center gap-1 text-xs font-semibold text-[#24221f] hover:text-[#8d4a3e]"
              >
                View all deals <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
              {seasonalDeals.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={toggleSavedProduct}
                  onQuickAdd={(productId, variantId) => addItemToBag(productId, variantId, 1)}
                />
              ))}
            </div>
          </div>
        )}
      </section>

      <section id="christmas-gift-guide" className="scroll-mt-28 space-y-5">
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8d4a3e]">
            Find just the right thing
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-[#24221f] sm:text-3xl">
            The Christmas Gift Guide
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#77736d]">
            Start with who you are shopping for, choose a budget, or browse by the kind of gift.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {giftGuideGroups.map((group) => (
            <div key={group.title} className="rounded-xl border border-[#e9e6df] bg-white p-4 sm:p-5">
              <h3 className="mb-3 text-sm font-bold text-[#24221f]">{group.title}</h3>
              <div className="space-y-2">
                {group.links.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    className="group flex min-h-14 items-center justify-between gap-3 rounded-lg bg-[#faf9f6] px-3 py-2.5 transition-colors hover:bg-[#f5f0e5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f]"
                  >
                    <span>
                      <span className="block text-sm font-semibold text-[#24221f]">{item.label}</span>
                      <span className="mt-0.5 block text-[11px] text-[#77736d]">{item.detail}</span>
                    </span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[#8d4a3e] transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold tracking-[-0.02em] text-[#24221f]">
              Shop by Category
            </h2>
            <p className="mt-1 text-xs text-[#77736d]">Explore our full product catalog.</p>
          </div>
          <Link
            to="/shop"
            className="inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-[#24221f] hover:text-[#8d4a3e]"
          >
            View all categories <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-4 gap-3 sm:gap-4 lg:grid-cols-8">
          {PRODUCT_CATEGORIES.map((category) => {
            const firstMatch = activeProducts.find((product) => product.category === category);
            return (
              <Link
                key={category}
                to={`/shop?category=${encodeURIComponent(category)}`}
                className="group flex min-h-24 flex-col items-center gap-2 rounded-lg p-1 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f]"
              >
                <span className="grid h-16 w-16 place-items-center overflow-hidden rounded-full border border-[#efede8] bg-[#f5f5f4] transition-transform group-hover:scale-105 sm:h-[82px] sm:w-[82px]">
                  {firstMatch ? (
                    <ProductArtwork
                      imageUrl={firstMatch.imageUrl}
                      alt=""
                      className="h-full w-full"
                    />
                  ) : (
                    <span className="text-sm text-[#77736d]" aria-hidden="true">✦</span>
                  )}
                </span>
                <span className="text-[11px] font-medium text-[#24221f] group-hover:text-[#8d4a3e] sm:text-xs">
                  {category}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold tracking-[-0.02em] text-[#24221f]">Featured Picks</h2>
          <Link
            to="/shop?view=bestsellers"
            className="inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-[#24221f] hover:text-[#8d4a3e]"
          >
            View all picks <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-5">
          {isBootstrapping && featuredProducts.length === 0
            ? Array.from({ length: 5 }, (_, idx) => (
                <div
                  key={idx}
                  className="h-[290px] rounded-lg border border-[#efede8] bg-[#f5f4f1] animate-pulse"
                />
              ))
            : featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={toggleSavedProduct}
                  onQuickAdd={(productId, variantId) => addItemToBag(productId, variantId, 1)}
                />
              ))}
        </div>
      </section>

      <section
        aria-label="Storefront guarantee"
        className="rounded-xl border border-[#e9e6df] bg-[#faf9f6] p-5 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#526b55]" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-bold text-[#24221f]">Kenya-wide delivery &amp; secure checkout</h2>
            <p className="mt-1 text-xs leading-relaxed text-[#5e5a54]">
              All prices are listed in KES with transparent delivery fees across Nairobi, Kiambu,
              Mombasa, Kisumu, and Nakuru.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-xl bg-[#f5f0e5] p-5 sm:px-6 sm:py-6">
        <div className="flex flex-col items-start gap-5 md:flex-row md:items-center">
          <div className="hidden h-[72px] w-24 shrink-0 overflow-hidden rounded-md sm:block">
            <ProductArtwork
              imageUrl={newsletterProductImg}
              alt=""
              className="h-full w-full"
            />
          </div>
          <div className="flex-1 space-y-0.5">
            <h2 className="text-base font-bold text-[#24221f] sm:text-lg">Seasonal updates</h2>
            <p className="text-xs text-[#4f4b45]">
              Subscribe for new arrivals, festive offers, and restock alerts.
            </p>
          </div>
          <div className="w-full md:w-[390px] space-y-1.5">
            <form onSubmit={handleNewsletterSubmit} noValidate className="flex min-h-11 w-full">
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => {
                  setNewsletterEmail(e.target.value);
                  if (newsletterError) setNewsletterError(null);
                }}
                placeholder="Enter your email"
                aria-label="Newsletter email address"
                aria-invalid={Boolean(newsletterError)}
                className="min-w-0 flex-1 rounded-l-md border border-r-0 border-[#ded9cf] bg-white px-3 text-base sm:text-sm focus:border-[#24221f] focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-11 shrink-0 rounded-r-md bg-[#173d2d] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#285a40] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-offset-2 cursor-pointer"
              >
                Subscribe
              </button>
            </form>
            {newsletterError && (
              <p role="alert" className="text-xs font-medium text-[#b94b42]">
                {newsletterError}
              </p>
            )}
          </div>
        </div>
      </section>

    </div>
  );
}

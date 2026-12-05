import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Headphones, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import heroLifestyleImg from '../assets/images/novella_hero_lifestyle_1796488603390.jpg';
import { ProductArtwork } from '../components/ProductArtwork';
import { ProductCard } from '../components/ProductCard';
import { useDemoStore } from '../context/DemoStoreContext';
import { formatKes } from '../lib/demoRepository';
import { PRODUCT_CATEGORIES } from '../types/store';

export function HomePage() {
  const {
    state,
    wishlistIds,
    toggleSavedProduct,
    addItemToBag,
    subscribeNewsletter,
    showToast,
  } = useDemoStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const activeProducts = state.products.filter((p) => p.active);
  const trendingProducts = activeProducts.filter((p) => p.featured).slice(0, 5);
  const recommendedProducts = activeProducts.slice(5, 10);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    subscribeNewsletter(newsletterEmail);
    setNewsletterEmail('');
    setNewsletterEmail('');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-3 pb-4 space-y-8">
      {/* 1. Hero Showcase */}
      <section
        className="relative rounded-[9px] overflow-hidden min-h-[290px] sm:min-h-[320px] flex items-center bg-[#f2eee6]"
        aria-label="Storefront hero"
      >
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${heroLifestyleImg})`,
          }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-[#f2eee6]/75 sm:bg-transparent"
          style={{
            background:
              'linear-gradient(90deg, #f2eee6 0%, #f2eee6 44%, rgba(242,238,230,0.82) 62%, rgba(242,238,230,0.22) 100%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 py-10 px-6 sm:px-[7%] max-w-[590px]">
          <p className="text-[11px] font-bold tracking-[0.13em] uppercase text-[#9b7752]">
            Quality. Style. Everyday.
          </p>
          <h1 className="text-3xl sm:text-[43px] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#24221f] mt-2 mb-3 text-balance">
            Everything You Love,
            <br />
            <span className="text-[#a77e5c]">All in One Place.</span>
          </h1>
          <p className="text-[13px] sm:text-sm text-[#4f4b45] max-w-[400px] leading-relaxed mb-5">
            Shop curated everyday essentials across 8 categories priced in KES, with fast Kenyan
            delivery and seamless M-Pesa or card checkout.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2.5 px-5 min-h-[44px] rounded-[5px] bg-[#24221f] text-white text-xs font-semibold hover:bg-[#49443d] transition-colors"
          >
            <span>Shop Now</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>

          <div className="flex flex-wrap items-center gap-5 sm:gap-7 mt-5 text-[11px] font-medium text-[#24221f]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#9b7752]" aria-hidden="true" />
              Secure Payments
            </span>
            <span className="inline-flex items-center gap-1.5">
              <RotateCcw className="w-3.5 h-3.5 text-[#9b7752]" aria-hidden="true" />
              Premium Quality
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-[#9b7752]" aria-hidden="true" />
              Fast Delivery
            </span>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category (8 Circular Category Tiles) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg sm:text-[19px] font-bold tracking-[-0.02em] text-[#24221f]">
            Shop by Category
          </h2>
          <Link
            to="/shop"
            className="text-xs font-semibold text-[#24221f] hover:text-[#b18b58] inline-flex items-center gap-1"
          >
            <span>View all categories</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
          {PRODUCT_CATEGORIES.map((category) => {
            const firstMatch = activeProducts.find((p) => p.category === category);
            return (
              <Link
                key={category}
                to={`/shop?category=${encodeURIComponent(category)}`}
                className="group text-center flex flex-col items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b18b58] rounded-lg p-1"
              >
                <span className="w-16 h-16 sm:w-[82px] sm:h-[82px] rounded-full bg-[#f5f5f4] border border-[#efede8] overflow-hidden grid place-items-center transition-transform duration-300 group-hover:scale-105">
                  {firstMatch ? (
                    <ProductArtwork
                      imageUrl={firstMatch.imageUrl}
                      alt={category}
                      className="w-full h-full"
                    />
                  ) : (
                    <span className="text-sm text-[#77736d]">✦</span>
                  )}
                </span>
                <span className="text-[11px] sm:text-xs font-medium text-[#24221f] group-hover:text-[#b18b58] transition-colors">
                  {category}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. 3-Card Promo Strip */}
      <section aria-label="Promotional highlights">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div className="min-h-[124px] rounded-[9px] p-5 bg-[#f3eee6] flex items-center justify-between gap-3 overflow-hidden">
            <div className="space-y-1">
              <p className="text-[10px] font-bold tracking-[0.13em] uppercase text-[#9b7752]">
                Deal of the Day
              </p>
              <h3 className="text-lg font-bold leading-tight text-[#24221f]">Up to 60% Off</h3>
              <p className="text-[11px] text-[#5e5a54]">On selected items only</p>
              <Link
                to="/shop?view=deals"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#24221f] hover:text-[#b18b58] pt-1"
              >
                <span>Shop Deals</span>
                <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </Link>
            </div>
            <div className="w-24 h-24 rounded-lg overflow-hidden shrink-0">
              <ProductArtwork imageUrl="svg:smartwatch" alt="Top deals preview" className="w-full h-full" />
            </div>
          </div>

          <div className="min-h-[124px] rounded-[9px] p-5 bg-[#f0f1f1] flex items-center justify-between gap-3 overflow-hidden">
            <div className="space-y-1">
              <p className="text-[10px] font-bold tracking-[0.13em] uppercase text-[#9b7752]">
                New Arrivals
              </p>
              <h3 className="text-lg font-bold leading-tight text-[#24221f]">Fresh Finds</h3>
              <p className="text-[11px] text-[#5e5a54]">
                Check out the latest products just for you
              </p>
              <Link
                to="/shop?view=new"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#24221f] hover:text-[#b18b58] pt-1"
              >
                <span>Explore Now</span>
                <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </Link>
            </div>
            <div className="w-24 h-24 rounded-lg overflow-hidden shrink-0">
              <ProductArtwork imageUrl="svg:sneakers" alt="New arrivals preview" className="w-full h-full" />
            </div>
          </div>

          <div className="min-h-[124px] rounded-[9px] p-5 bg-[#24221f] text-white flex items-center justify-between gap-3 overflow-hidden">
            <div className="space-y-1">
              <p className="text-[10px] font-bold tracking-[0.13em] uppercase text-[#d7b88c]">
                Member Exclusive
              </p>
              <h3 className="text-lg font-bold leading-tight text-white">Extra 10% Off</h3>
              <p className="text-[11px] text-[#d5d0c8]">
                On qualifying orders above KES 2,000 (Demo)
              </p>
              <button
                type="button"
                onClick={() => showToast('Use demo code FESTIVE10 at cart or checkout')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-[#d7b88c] pt-1 cursor-pointer"
              >
                <span>Code FESTIVE10</span>
                <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
            <div className="w-24 h-24 rounded-lg overflow-hidden shrink-0">
              <ProductArtwork imageUrl="svg:headphones" alt="Member promo preview" className="w-full h-full" />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Trending Now (5-Column Desktop Product Grid) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg sm:text-[19px] font-bold tracking-[-0.02em] text-[#24221f]">
            Trending Now
          </h2>
          <Link
            to="/shop?view=bestsellers"
            className="text-xs font-semibold text-[#24221f] hover:text-[#b18b58] inline-flex items-center gap-1"
          >
            <span>View all products</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-3.5">
          {trendingProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={toggleSavedProduct}
              onQuickAdd={(pid, vid) => addItemToBag(pid, vid, 1)}
            />
          ))}
        </div>
      </section>

      {/* 5. 4-Column Store Benefits Strip */}
      <section
        aria-label="Store benefits"
        className="bg-[#faf9f6] border border-[#efede8] rounded-[9px] px-5 py-4 grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="flex items-center gap-3">
          <Truck className="w-5 h-5 text-[#24221f] shrink-0" aria-hidden="true" />
          <div>
            <p className="text-xs font-bold text-[#24221f]">Free Shipping</p>
            <p className="text-[11px] text-[#77736d] tabular-nums">
              On orders over {formatKes(state.settings.freeDeliveryThresholdKes)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <RotateCcw className="w-5 h-5 text-[#24221f] shrink-0" aria-hidden="true" />
          <div>
            <p className="text-xs font-bold text-[#24221f]">Easy Returns</p>
            <p className="text-[11px] text-[#77736d]">30-day return policy (Demo)</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-[#24221f] shrink-0" aria-hidden="true" />
          <div>
            <p className="text-xs font-bold text-[#24221f]">Manual M-Pesa &amp; COD</p>
            <p className="text-[11px] text-[#77736d]">Simulated verification workflow</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Headphones className="w-5 h-5 text-[#24221f] shrink-0" aria-hidden="true" />
          <div>
            <p className="text-xs font-bold text-[#24221f]">Customer Support</p>
            <p className="text-[11px] text-[#77736d]">Track orders &amp; open tickets</p>
          </div>
        </div>
      </section>

      {/* 6. Recommended for You (Second 5-Column Product Grid) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg sm:text-[19px] font-bold tracking-[-0.02em] text-[#24221f]">
            Recommended for You
          </h2>
          <Link
            to="/shop"
            className="text-xs font-semibold text-[#24221f] hover:text-[#b18b58] inline-flex items-center gap-1"
          >
            <span>View all recommendations</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-3.5">
          {recommendedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={toggleSavedProduct}
              onQuickAdd={(pid, vid) => addItemToBag(pid, vid, 1)}
            />
          ))}
        </div>
      </section>

      {/* 7. Stay in the Loop Newsletter */}
      <section className="bg-[#f5f2eb] rounded-[9px] p-5 sm:px-6 flex flex-col md:flex-row items-start md:items-center gap-5">
        <div className="w-24 h-[72px] rounded-[5px] overflow-hidden shrink-0 hidden sm:block">
          <ProductArtwork
            imageUrl="/src/assets/images/product_kisii_carafe_1796488602636.jpg"
            alt="TheChrismassFrost newsletter showcase"
            className="w-full h-full"
          />
        </div>

        <div className="flex-1 space-y-0.5">
          <h3 className="text-base sm:text-lg font-bold text-[#24221f]">Stay in the Loop</h3>
          <p className="text-xs text-[#4f4b45]">
            Subscribe for new arrivals, restock alerts, and seasonal highlights across Kenya.
          </p>
        </div>

        <form onSubmit={handleNewsletterSubmit} className="flex w-full md:w-[390px] min-h-[44px]">
          <input
            type="email"
            required
            value={newsletterEmail}
            onChange={(e) => setNewsletterEmail(e.target.value)}
            placeholder="Enter your email"
            aria-label="Newsletter email address"
            className="flex-1 min-w-0 bg-white border border-[#ded9cf] border-r-0 px-3 text-sm rounded-l-[5px] focus:outline-none focus:border-[#24221f]"
          />
          <button
            type="submit"
            className="px-5 bg-[#24221f] text-white text-xs font-semibold rounded-r-[5px] hover:bg-[#49443d] transition-colors cursor-pointer shrink-0"
          >
            Subscribe
          </button>
        </form>
      </section>
    </div>
  );
}

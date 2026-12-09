import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Gift, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import heroLifestyleImg from '../assets/images/novella_hero_lifestyle_1796488603390.jpg';
import { ProductCard } from '../components/ProductCard';
import { QuickViewModal } from '../components/QuickViewModal';
import { useDemoStore } from '../context/DemoStoreContext';
import { formatKes } from '../lib/demoRepository';
import type { Product } from '../types/store';

const SNOW_MOTES = [
  { left: '8%', size: 6, dur: '11s', delay: '0s' },
  { left: '19%', size: 4, dur: '14s', delay: '-3s' },
  { left: '32%', size: 7, dur: '12s', delay: '-6s' },
  { left: '46%', size: 5, dur: '15s', delay: '-2s' },
  { left: '61%', size: 6, dur: '13s', delay: '-8s' },
  { left: '74%', size: 4, dur: '11s', delay: '-5s' },
  { left: '86%', size: 7, dur: '16s', delay: '-1s' },
  { left: '94%', size: 5, dur: '12s', delay: '-4s' },
];

const CATEGORY_CARDS = [
  {
    eyebrow: 'Thoughtful surprises',
    title: 'Gifts & giving',
    to: '/gifts',
    image:
      'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=700&q=80',
    alt: 'Wrapped festive gifts',
  },
  {
    eyebrow: 'Bring home the warmth',
    title: 'Home & living',
    to: '/shop?category=Home%20%26%20Living',
    image:
      'https://images.unsplash.com/photo-1576919228236-a097c32a5cd4?auto=format&fit=crop&w=700&q=80',
    alt: 'Cosy festive living room',
  },
  {
    eyebrow: 'Little moments of care',
    title: 'Beauty & self-care',
    to: '/shop?category=Beauty',
    image:
      'https://images.unsplash.com/photo-1543589077-47d81606c1bf?auto=format&fit=crop&w=700&q=80',
    alt: 'Golden Christmas accents',
  },
  {
    eyebrow: 'Seasonal stories',
    title: 'Curated edits',
    to: '/collections',
    image:
      'https://images.unsplash.com/photo-1545048702-79362596cdc9?auto=format&fit=crop&w=700&q=80',
    alt: 'Curated holiday table',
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
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const today = new Date().toISOString().slice(0, 10);
  const activeProducts = state.products.filter((product) => product.active);
  const featuredProducts = activeProducts.filter((product) => product.featured);
  const showcaseProducts = (
    featuredProducts.length >= 4 ? featuredProducts : activeProducts
  ).slice(0, 4);

  const festiveCoupon = state.coupons.find(
    (coupon) => coupon.active && coupon.expiresAt >= today,
  );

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
    <div>
      {/* Split Editorial Hero */}
      <section
        aria-label="The Christmas collection"
        className="max-w-[1440px] mx-auto min-h-[540px] lg:min-h-[580px] relative overflow-hidden bg-[#e9e3d6] grid grid-cols-1 lg:grid-cols-[48%_52%]"
      >
        {/* Subtle Festive Snow Motes */}
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden" aria-hidden="true">
          {SNOW_MOTES.map((m, idx) => (
            <span
              key={idx}
              className="cf-snow-mote absolute -top-3 rounded-full"
              style={{
                left: m.left,
                width: `${m.size}px`,
                height: `${m.size}px`,
                background: 'radial-gradient(circle, rgba(255,253,245,0.9), rgba(217,188,130,0.25))',
                animationDuration: m.dur,
                animationDelay: m.delay,
              }}
            />
          ))}
        </div>

        <div className="cf-hero-stagger relative z-20 flex flex-col justify-center px-6 py-14 sm:px-12 lg:px-[clamp(28px,6vw,88px)] lg:py-[72px]">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#762d3d]">
            The Christmas collection · 2026
          </span>
          <h1 className="font-serif font-normal text-[clamp(44px,5.4vw,76px)] leading-[0.98] tracking-[-0.02em] text-[#173f35] mt-4 mb-4 max-w-[540px]">
            Christmas,
            <br />
            beautifully
            <br />
            discovered.
          </h1>
          <p className="text-[#465249] leading-[1.75] max-w-[430px] text-[15px]">
            Thoughtful gifts, festive home pieces and little moments that make December feel
            extraordinary. Wrapped with care and delivered across Kenya.
          </p>
          <div className="flex flex-wrap gap-3 mt-7">
            <Link
              to="/christmas"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded bg-[#173f35] border border-[#173f35] px-6 text-xs font-semibold uppercase tracking-[0.1em] text-white hover:bg-[#244e42] hover:-translate-y-0.5 transition-all"
            >
              Shop Christmas
            </Link>
            <Link
              to="/gifts"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded border border-[#173f35] px-6 text-xs font-semibold uppercase tracking-[0.1em] text-[#173f35] hover:bg-[#173f35] hover:text-white transition-all"
            >
              Open gift finder
            </Link>
          </div>
        </div>

        <div className="relative overflow-hidden min-h-[340px] lg:min-h-[580px] bg-[#dfd8c8]">
          <div
            className="cf-hero-zoom absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1512389142860-9c449e58a543?auto=format&fit=crop&w=1600&q=85'), url(${heroLifestyleImg})`,
              backgroundPosition: 'center 46%',
            }}
            role="img"
            aria-label="Warm festive Christmas tree and wrapped gifts"
          />
          <div
            className="hidden lg:block absolute inset-0 z-10 pointer-events-none"
            style={{
              background:
                'linear-gradient(90deg, #e9e3d6 0%, rgba(233,227,214,0.72) 12%, rgba(233,227,214,0) 34%)',
            }}
            aria-hidden="true"
          />
          <Link
            to="/collections/christmas-home"
            className="absolute right-5 bottom-5 sm:right-7 sm:bottom-7 z-20 bg-[#fffdf8]/95 backdrop-blur-md border border-[#b89555]/35 rounded px-5 py-4 max-w-[250px] shadow-[0_6px_20px_rgba(20,42,32,0.08)] hover:-translate-y-1 transition-transform"
          >
            <small className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#b89555] mb-1">
              December Dispatch
            </small>
            <strong className="block font-serif italic font-medium text-[20px] leading-tight text-[#173f35]">
              Give a little wonder.
            </strong>
            <span className="inline-flex items-center gap-1 mt-1.5 text-xs font-semibold text-[#762d3d]">
              Explore the festive edit <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </section>

      {/* Trust Strip */}
      <div className="flex flex-wrap items-center justify-center gap-x-8 sm:gap-x-12 gap-y-3 px-6 py-4 border-b border-[#e5dfd2] bg-[#fffdf8] text-[#4a554e] text-xs font-medium tracking-[0.03em]">
        <span className="inline-flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#b89555]" aria-hidden="true" />
          Thoughtfully curated
        </span>
        <span className="inline-flex items-center gap-2">
          <Truck className="w-4 h-4 text-[#b89555]" aria-hidden="true" />
          Same-day Nairobi dispatch
        </span>
        <span className="inline-flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#b89555]" aria-hidden="true" />
          M-Pesa &amp; Card secured
        </span>
        <span className="inline-flex items-center gap-2">
          <Gift className="w-4 h-4 text-[#b89555]" aria-hidden="true" />
          Signature gift wrapping
        </span>
      </div>

      {/* Category Cards: A World of Christmas */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-7 py-16 sm:py-[74px]">
        <div className="text-center mb-9">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b89555]">
            A world of Christmas
          </span>
          <h2 className="font-serif font-normal text-[clamp(32px,3.8vw,46px)] leading-[1.08] text-[#173f35] mt-2.5 mb-3">
            Where will the season take you?
          </h2>
          <p className="text-[#677068] text-sm leading-[1.7] max-w-[560px] mx-auto">
            Explore the little details, considered keepsakes and festive finds that make this time
            of year feel special.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {CATEGORY_CARDS.map((card) => (
            <Link
              key={card.title}
              to={card.to}
              className="group relative overflow-hidden rounded aspect-[4/5] bg-[#e8e1d4] text-white block"
            >
              <img
                src={card.image}
                alt={card.alt}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(16,27,22,0) 35%, rgba(16,27,22,0.45) 68%, rgba(16,27,22,0.84) 100%)',
                }}
              />
              <div className="absolute z-10 bottom-5 left-5 right-5">
                <small className="block uppercase tracking-[0.16em] text-[10px] sm:text-[11px] font-semibold text-[#d9bc82] mb-1">
                  {card.eyebrow}
                </small>
                <strong className="font-serif font-normal text-2xl sm:text-[28px] leading-[1.1] block">
                  {card.title}
                </strong>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Gift Finder Panel */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-7 pb-16 sm:pb-[74px]">
        <div className="bg-[#f5f1e8] rounded border border-[#e5dfd2] grid grid-cols-1 lg:grid-cols-2 overflow-hidden">
          <div className="p-8 sm:p-11 lg:px-[10%] flex flex-col justify-center">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#762d3d]">
              The art of giving
            </span>
            <h2 className="font-serif font-normal text-[clamp(32px,3.6vw,44px)] leading-[1.06] text-[#173f35] mt-3 mb-3.5">
              The perfect gift
              <br />
              is closer than you think.
            </h2>
            <p className="text-sm leading-[1.75] text-[#4a554e] max-w-[420px] mb-6">
              Whether you’re celebrating someone close or picking a little joy for a colleague,
              start with the person or the budget you have in mind.
            </p>
            <Link
              to="/gifts"
              className="self-start inline-flex min-h-11 items-center justify-center rounded bg-[#173f35] px-6 text-xs font-semibold uppercase tracking-[0.1em] text-white hover:bg-[#244e42] transition-colors"
            >
              Explore the gift finder
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-6 sm:p-8 content-center">
            {[
              { title: 'For her', sub: 'Thoughtful favourites', to: '/gifts?recipient=her' },
              { title: 'For him', sub: 'Something memorable', to: '/gifts?recipient=him' },
              { title: 'For family', sub: 'Made to be shared', to: '/gifts?recipient=family' },
              { title: 'Under KSh 2,000', sub: 'Little joys, lovely finds', to: '/gifts?budget=under2000' },
            ].map((choice) => (
              <Link
                key={choice.title}
                to={choice.to}
                className="border border-[#d9d1c2] rounded bg-[#fffdf8] p-5 text-[#173f35] font-serif text-[22px] font-medium hover:border-[#b89555] hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(20,42,32,0.06)] transition-all flex flex-col justify-center"
              >
                <span>{choice.title}</span>
                <small className="block font-sans text-[11px] font-semibold uppercase tracking-[0.1em] text-[#677068] mt-1.5">
                  {choice.sub}
                </small>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Season's Favourites Product Grid */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-7 pb-16 sm:pb-[74px]">
        <div className="text-center mb-9">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b89555]">
            A few things we love
          </span>
          <h2 className="font-serif font-normal text-[clamp(32px,3.8vw,46px)] leading-[1.08] text-[#173f35] mt-2.5 mb-3">
            Discover the season’s favourites
          </h2>
          <p className="text-[#677068] text-sm leading-[1.7] max-w-[560px] mx-auto">
            A considered edit of bestsellers and new December arrivals to make every moment count.
          </p>
        </div>

        {isBootstrapping && showcaseProducts.length === 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] rounded bg-[#efeae0] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {showcaseProducts.map((product) => (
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

        <div className="text-center mt-9">
          <Link
            to="/shop"
            className="inline-flex min-h-12 items-center justify-center rounded border border-[#173f35] px-7 text-xs font-semibold uppercase tracking-[0.1em] text-[#173f35] hover:bg-[#173f35] hover:text-white transition-colors"
          >
            Explore all {activeProducts.length} products
          </Link>
        </div>
      </section>

      {/* Burgundy Campaign Banner */}
      <section
        className="relative overflow-hidden text-white px-6 sm:px-[8%] py-16 grid grid-cols-1 md:grid-cols-[1fr_auto] items-center gap-7"
        style={{ background: 'linear-gradient(120deg, #762d3d 0%, #5d202e 100%)' }}
      >
        <div className="relative z-10">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#d9bc82]">
            A season worth celebrating
          </span>
          <h2 className="font-serif font-normal text-[clamp(34px,4.2vw,52px)] leading-[1.06] my-2.5">
            A little Christmas magic,
            <br />
            for a little less.
          </h2>
          <p className="text-[#f3e2e4] leading-[1.75] max-w-[540px] text-[15px]">
            Enjoy{' '}
            {festiveCoupon
              ? festiveCoupon.discountType === 'percent'
                ? `${festiveCoupon.discountValue}% off`
                : `${formatKes(festiveCoupon.discountValue)} off`
              : '10% off'}{' '}
            your seasonal order with code{' '}
            <strong className="text-white">{festiveCoupon?.code ?? 'FESTIVE10'}</strong>, plus
            complimentary Nairobi delivery on orders above{' '}
            {formatKes(state.settings.freeDeliveryThresholdKes || 5000)}.
          </p>
        </div>
        <Link
          to="/offers"
          className="relative z-10 justify-self-start md:justify-self-end inline-flex min-h-12 items-center justify-center rounded bg-[#f7f0e5] border border-[#f7f0e5] px-6 text-xs font-semibold uppercase tracking-[0.1em] text-[#762d3d] hover:bg-white transition-colors"
        >
          Explore the offers
        </Link>
      </section>

      {/* Editorial Stories */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-7 py-16 sm:py-[74px]">
        <div className="text-center mb-9">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b89555]">
            Stories of the season
          </span>
          <h2 className="font-serif font-normal text-[clamp(32px,3.8vw,46px)] leading-[1.08] text-[#173f35] mt-2.5 mb-3">
            Make room for a little wonder.
          </h2>
          <p className="text-[#677068] text-sm leading-[1.7] max-w-[560px] mx-auto">
            Inspiration for thoughtful giving, candlelit tables and the quiet moments in between.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1.15fr_0.85fr] gap-4 sm:gap-5">
          <Link
            to="/collections/christmas-home"
            className="group relative min-h-[360px] sm:min-h-[390px] overflow-hidden rounded bg-[#ddd] block text-white"
          >
            <img
              src="https://images.unsplash.com/photo-1511268011861-691ed210aae8?auto=format&fit=crop&w=1100&q=80"
              alt="Warm festive home gathering"
              loading="lazy"
              className="w-full h-full min-h-[360px] sm:min-h-[390px] object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(16,27,22,0) 35%, rgba(16,27,22,0.45) 68%, rgba(16,27,22,0.84) 100%)',
              }}
            />
            <div className="absolute z-10 left-7 right-7 bottom-7 max-w-[460px]">
              <small className="block uppercase tracking-[0.16em] text-[11px] font-semibold text-[#d9bc82]">
                The Christmas home
              </small>
              <h3 className="font-serif font-normal text-[clamp(28px,3vw,36px)] leading-[1.1] my-2">
                Gather close. Make memories.
              </h3>
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] border-b border-white/55 pb-0.5 group-hover:gap-3 group-hover:border-white transition-all">
                Explore the festive edit <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </div>
          </Link>

          <Link
            to="/collections/thoughtful-giving"
            className="group relative min-h-[360px] sm:min-h-[390px] overflow-hidden rounded bg-[#ddd] block text-white"
          >
            <img
              src="https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=80"
              alt="Hands wrapping a ribboned gift"
              loading="lazy"
              className="w-full h-full min-h-[360px] sm:min-h-[390px] object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(16,27,22,0) 35%, rgba(16,27,22,0.45) 68%, rgba(16,27,22,0.84) 100%)',
              }}
            />
            <div className="absolute z-10 left-7 right-7 bottom-7 max-w-[460px]">
              <small className="block uppercase tracking-[0.16em] text-[11px] font-semibold text-[#d9bc82]">
                The art of giving
              </small>
              <h3 className="font-serif font-normal text-[clamp(28px,3vw,36px)] leading-[1.1] my-2">
                It’s the thought that makes it.
              </h3>
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] border-b border-white/55 pb-0.5 group-hover:gap-3 group-hover:border-white transition-all">
                Discover thoughtful gifts <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* Newsletter */}
      <section className="bg-[#f5f1e8] px-5 py-16 text-center border-t border-[#e5dfd2]">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#762d3d]">
          A note from us
        </span>
        <h2 className="font-serif font-normal text-[clamp(32px,3.6vw,42px)] text-[#173f35] mt-2.5 mb-2.5">
          Let a little wonder find you.
        </h2>
        <p className="text-[#677068] text-sm max-w-[460px] mx-auto">
          Join our seasonal list for early access to limited hampers, festive styling notes, and 10%
          off your first order.
        </p>
        <form
          onSubmit={handleNewsletterSubmit}
          noValidate
          className="flex flex-col sm:flex-row max-w-[470px] mx-auto mt-6 gap-2"
        >
          <input
            type="email"
            value={newsletterEmail}
            onChange={(e) => {
              setNewsletterEmail(e.target.value);
              if (newsletterError) setNewsletterError(null);
            }}
            placeholder="Your email address"
            aria-label="Email address"
            className="flex-1 min-w-0 min-h-12 border border-[#d5cebf] rounded bg-white px-4 text-base sm:text-sm text-[#1e2722] outline-none focus:border-[#b89555]"
          />
          <button
            type="submit"
            className="min-h-12 px-6 rounded bg-[#173f35] text-white text-xs font-semibold uppercase tracking-[0.1em] hover:bg-[#244e42] transition-colors shrink-0 cursor-pointer"
          >
            Join the list
          </button>
        </form>
        {newsletterError && (
          <p role="alert" className="text-xs font-medium text-[#762d3d] mt-2.5">
            {newsletterError}
          </p>
        )}
      </section>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToBag={(productId, variantId) => addItemToBag(productId, variantId, 1)}
      />
    </div>
  );
}

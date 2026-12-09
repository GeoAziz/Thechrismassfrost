import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Gift,
  Heart,
  Home,
  LayoutGrid,
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useDemoStore } from '../context/DemoStoreContext';
import { formatKes } from '../lib/demoRepository';
import { ProductArtwork } from './ProductArtwork';

const FREE_DELIVERY_THRESHOLD = 4500;

export function CustomerLayout() {
  const { state, bagCount, wishlistIds, toast, updateBagQty } = useDemoStore();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bagDrawerOpen, setBagDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const searchWrapRef = useRef<HTMLDivElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const bagButtonRef = useRef<HTMLButtonElement>(null);

  const activeProducts = useMemo(
    () => state.products.filter((p) => p.active),
    [state.products],
  );

  const searchHits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return activeProducts
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q),
      )
      .slice(0, 5);
  }, [activeProducts, searchQuery]);

  const cartEntries = useMemo(() => {
    return state.cart
      .map((item) => {
        const product = state.products.find((p) => p.id === item.productId);
        const variant = product?.variants.find((v) => v.id === item.variantId);
        if (!product || !variant) return null;
        return {
          ...item,
          product,
          variant,
          lineTotal: variant.priceKes * item.quantity,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [state.cart, state.products]);

  const cartSubtotal = useMemo(
    () => cartEntries.reduce((sum, entry) => sum + entry.lineTotal, 0),
    [cartEntries],
  );

  const freeDeliveryThreshold = state.settings.freeDeliveryThresholdKes || 5000;
  const remainingForFreeDelivery = Math.max(0, freeDeliveryThreshold - cartSubtotal);
  const freeDeliveryPct = Math.min(100, Math.round((cartSubtotal / freeDeliveryThreshold) * 100));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setBagDrawerOpen(false);
    setSearchFocused(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!searchFocused) return;
    const handleOutside = (e: PointerEvent) => {
      if (e.target instanceof Node && !searchWrapRef.current?.contains(e.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [searchFocused]);

  useEffect(() => {
    if (!mobileMenuOpen && !bagDrawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (bagDrawerOpen) {
          setBagDrawerOpen(false);
          bagButtonRef.current?.focus();
        } else if (mobileMenuOpen) {
          setMobileMenuOpen(false);
          mobileMenuButtonRef.current?.focus();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen, bagDrawerOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchFocused(false);
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop');
  };

  const isNavActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fffdf8] text-[#1e2722]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] focus:rounded focus:bg-[#173f35] focus:px-4 focus:py-2.5 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      {/* Announcement Bar */}
      <div className="bg-[#173f35] text-[#f8f3e8] text-center px-4 py-2.5 text-[11px] sm:text-xs tracking-[0.08em] uppercase">
        <span>Christmas Dispatch</span>
        <span className="text-[#d9bc82] mx-2" aria-hidden="true">✦</span>
        <span>Order by Dec 21 for Nairobi delivery before Christmas</span>
        <span className="hidden sm:inline">
          <span className="text-[#d9bc82] mx-2" aria-hidden="true">✦</span>
          M-Pesa &amp; Card accepted
        </span>
      </div>

      {/* Sticky Site Header */}
      <header
        className={`sticky top-0 z-40 border-b border-[#e5dfd2] backdrop-blur-md transition-all duration-300 ${
          scrolled
            ? 'bg-[#fffdf8]/98 shadow-[0_8px_28px_rgba(18,38,29,0.08)]'
            : 'bg-[#fffdf8]/95'
        }`}
      >
        <div
          className={`max-w-[1320px] mx-auto px-4 sm:px-7 grid grid-cols-[1fr_auto] md:grid-cols-[1fr_minmax(260px,430px)_1fr] items-center gap-3 sm:gap-5 transition-all duration-300 ${
            scrolled ? 'py-2.5' : 'py-3.5'
          }`}
        >
          {/* Brand + Mobile Menu Button */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            <button
              ref={mobileMenuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden w-11 h-11 -ml-2 rounded-full inline-flex items-center justify-center text-[#173f35] hover:bg-[#f5f1e8] transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <Link
              to="/"
              className="font-serif text-[19px] sm:text-[24px] font-semibold tracking-[0.1em] sm:tracking-[0.12em] text-[#173f35] leading-none truncate"
            >
              THECHRISMASSFROST
              <small className="block text-left sm:text-center font-sans text-[9px] sm:text-[10px] font-semibold tracking-[0.24em] text-[#b89555] mt-1">
                THE CHRISTMAS EDITION
              </small>
            </Link>
          </div>

          {/* Search Bar (Desktop center, mobile second row) */}
          <div
            ref={searchWrapRef}
            className="relative col-span-2 md:col-span-1 order-3 md:order-2 w-full"
          >
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              className="flex items-center gap-2 border border-[#e5dfd2] rounded bg-white pl-3 pr-1.5 py-1.5 text-[#677068] focus-within:border-[#b89555] focus-within:ring-2 focus-within:ring-[#b89555]/20 transition-all"
            >
              <Search className="w-4 h-4 shrink-0 text-[#677068]" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search gifts, hampers, candles…"
                aria-label="Search products"
                className="w-full min-w-0 bg-transparent border-0 outline-none text-base sm:text-sm text-[#1e2722] placeholder:text-[#8a928a]"
              />
              <button
                type="submit"
                aria-label="Submit search"
                className="px-2.5 py-1.5 rounded-[3px] bg-[#f5f1e8] text-[#173f35] hover:bg-[#173f35] hover:text-white transition-colors inline-flex items-center justify-center shrink-0"
              >
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </form>

            {/* Live Search Dropdown */}
            {searchFocused && searchQuery.trim().length > 0 && (
              <div
                role="listbox"
                aria-label="Search suggestions"
                className="cf-fade-down absolute top-[calc(100%+6px)] left-0 right-0 bg-[#fffdf8] border border-[#e5dfd2] rounded shadow-[0_18px_44px_rgba(20,42,32,0.12)] z-50 overflow-hidden"
              >
                {searchHits.length > 0 ? (
                  <>
                    {searchHits.map((product) => {
                      const price = product.variants[0]?.priceKes ?? 0;
                      return (
                        <Link
                          key={product.id}
                          to={`/product/${product.slug}`}
                          onClick={() => setSearchFocused(false)}
                          className="flex items-center gap-3 px-3.5 py-2.5 border-b border-[#e5dfd2] last:border-b-0 hover:bg-[#f5f1e8] transition-colors"
                        >
                          <div className="w-10 h-12 rounded-[2px] overflow-hidden bg-[#f5f1e8] shrink-0">
                            <ProductArtwork
                              imageUrl={product.imageUrl}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <strong className="block font-serif text-[17px] font-medium text-[#173f35] leading-tight truncate">
                              {product.name}
                            </strong>
                            <span className="text-xs text-[#677068]">{product.category}</span>
                          </div>
                          <span className="text-xs font-semibold text-[#173f35] whitespace-nowrap tabular-nums">
                            {formatKes(price)}
                          </span>
                        </Link>
                      );
                    })}
                    <Link
                      to={`/shop?q=${encodeURIComponent(searchQuery.trim())}`}
                      onClick={() => setSearchFocused(false)}
                      className="block text-center py-2.5 bg-[#f5f1e8] hover:bg-[#ede6d8] text-xs font-semibold tracking-[0.08em] uppercase text-[#173f35] transition-colors"
                    >
                      View all results for “{searchQuery.trim()}” →
                    </Link>
                  </>
                ) : (
                  <div className="p-4 text-center text-sm text-[#677068]">
                    No products matched “{searchQuery.trim()}”.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Utility Actions */}
          <div className="flex items-center justify-end gap-1 sm:gap-1.5 order-2 md:order-3">
            <Link
              to="/account"
              aria-label="My account"
              className="hidden sm:inline-flex w-11 h-11 rounded-full items-center justify-center text-[#173f35] hover:bg-[#f5f1e8] hover:text-[#762d3d] transition-colors"
            >
              <User className="w-[19px] h-[19px]" aria-hidden="true" />
            </Link>
            <Link
              to="/wishlist"
              aria-label={`Wishlist (${wishlistIds.length} saved)`}
              className="hidden sm:inline-flex relative w-11 h-11 rounded-full items-center justify-center text-[#173f35] hover:bg-[#f5f1e8] hover:text-[#762d3d] transition-colors"
            >
              <Heart className="w-[19px] h-[19px]" aria-hidden="true" />
              {wishlistIds.length > 0 && (
                <span className="absolute top-1 right-0.5 bg-[#762d3d] text-white rounded-full text-[10px] font-bold min-w-[18px] h-[18px] px-1 inline-flex items-center justify-center tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
            </Link>
            <button
              ref={bagButtonRef}
              type="button"
              onClick={() => setBagDrawerOpen(true)}
              aria-label={`Open shopping bag (${bagCount} items)`}
              aria-expanded={bagDrawerOpen}
              className="relative w-11 h-11 rounded-full inline-flex items-center justify-center text-[#173f35] hover:bg-[#f5f1e8] hover:text-[#762d3d] transition-colors"
            >
              <ShoppingBag className="w-[19px] h-[19px]" aria-hidden="true" />
              {bagCount > 0 && (
                <span className="absolute top-1 right-0.5 bg-[#762d3d] text-white rounded-full text-[10px] font-bold min-w-[18px] h-[18px] px-1 inline-flex items-center justify-center tabular-nums">
                  {bagCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Desktop Main Navigation with Hover Mega-Menus */}
        <nav
          aria-label="Main navigation"
          className="hidden md:flex items-center justify-center gap-8 px-5 pb-2.5"
        >
          <Link
            to="/"
            className={`relative py-2 text-xs font-semibold tracking-[0.09em] uppercase transition-colors after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0.5 after:h-[1.5px] after:bg-[#762d3d] after:origin-left after:transition-transform after:duration-300 ${
              isNavActive('/')
                ? 'text-[#762d3d] after:scale-x-100'
                : 'text-[#2c3a32] hover:text-[#762d3d] after:scale-x-0 hover:after:scale-x-100'
            }`}
          >
            Home
          </Link>

          {/* Shop Mega Menu */}
          <div className="relative group">
            <Link
              to="/shop"
              className={`relative py-2 text-xs font-semibold tracking-[0.09em] uppercase transition-colors inline-flex items-center gap-1 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0.5 after:h-[1.5px] after:bg-[#762d3d] after:origin-left after:transition-transform after:duration-300 ${
                isNavActive('/shop')
                  ? 'text-[#762d3d] after:scale-x-100'
                  : 'text-[#2c3a32] hover:text-[#762d3d] after:scale-x-0 group-hover:after:scale-x-100'
              }`}
            >
              Shop
            </Link>
            <div className="absolute top-full left-1/2 -translate-x-1/2 translate-y-2 w-[520px] bg-[#fffdf8] border border-[#e5dfd2] rounded shadow-[0_18px_44px_rgba(20,42,32,0.11)] p-6 grid grid-cols-2 gap-6 opacity-0 invisible pointer-events-none group-hover:opacity-100 group-hover:visible group-hover:pointer-events-auto group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:visible group-focus-within:pointer-events-auto group-focus-within:translate-y-0 transition-all duration-200 z-50">
              <div>
                <h4 className="font-serif text-xl font-medium text-[#173f35] mb-3">
                  Explore the shop
                </h4>
                <div className="flex flex-col space-y-1.5 text-[13px] text-[#4a554e]">
                  <Link to="/shop" className="py-1 hover:text-[#762d3d] hover:translate-x-1 transition-all">
                    All products
                  </Link>
                  <Link to="/shop?view=new" className="py-1 hover:text-[#762d3d] hover:translate-x-1 transition-all">
                    New arrivals
                  </Link>
                  <Link to="/shop?view=bestsellers" className="py-1 hover:text-[#762d3d] hover:translate-x-1 transition-all">
                    Bestsellers
                  </Link>
                  <Link to="/shop?category=Home%20%26%20Living" className="py-1 hover:text-[#762d3d] hover:translate-x-1 transition-all">
                    Home &amp; living
                  </Link>
                  <Link to="/shop?category=Beauty" className="py-1 hover:text-[#762d3d] hover:translate-x-1 transition-all">
                    Beauty &amp; self-care
                  </Link>
                  <Link to="/shop?category=Electronics" className="py-1 hover:text-[#762d3d] hover:translate-x-1 transition-all">
                    Tech &amp; gadgets
                  </Link>
                </div>
              </div>
              <div className="bg-[#f5f1e8] p-5 rounded flex flex-col justify-center">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#762d3d]">
                  The seasonal edit
                </span>
                <strong className="font-serif text-2xl font-medium text-[#173f35] leading-tight my-2">
                  Find something wonderful.
                </strong>
                <span className="text-xs text-[#677068]">
                  Thoughtful picks, beautifully wrapped and delivered across Kenya.
                </span>
              </div>
            </div>
          </div>

          {/* Gifts Mega Menu */}
          <div className="relative group">
            <Link
              to="/gifts"
              className={`relative py-2 text-xs font-semibold tracking-[0.09em] uppercase transition-colors inline-flex items-center gap-1 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0.5 after:h-[1.5px] after:bg-[#762d3d] after:origin-left after:transition-transform after:duration-300 ${
                isNavActive('/gifts')
                  ? 'text-[#762d3d] after:scale-x-100'
                  : 'text-[#2c3a32] hover:text-[#762d3d] after:scale-x-0 group-hover:after:scale-x-100'
              }`}
            >
              Gifts
            </Link>
            <div className="absolute top-full left-1/2 -translate-x-1/2 translate-y-2 w-[500px] bg-[#fffdf8] border border-[#e5dfd2] rounded shadow-[0_18px_44px_rgba(20,42,32,0.11)] p-6 grid grid-cols-2 gap-6 opacity-0 invisible pointer-events-none group-hover:opacity-100 group-hover:visible group-hover:pointer-events-auto group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:visible group-focus-within:pointer-events-auto group-focus-within:translate-y-0 transition-all duration-200 z-50">
              <div>
                <h4 className="font-serif text-xl font-medium text-[#173f35] mb-3">
                  Gifts by person
                </h4>
                <div className="flex flex-col space-y-1.5 text-[13px] text-[#4a554e]">
                  <Link to="/gifts?recipient=her" className="py-1 hover:text-[#762d3d] hover:translate-x-1 transition-all">
                    For her
                  </Link>
                  <Link to="/gifts?recipient=him" className="py-1 hover:text-[#762d3d] hover:translate-x-1 transition-all">
                    For him
                  </Link>
                  <Link to="/gifts?recipient=family" className="py-1 hover:text-[#762d3d] hover:translate-x-1 transition-all">
                    For family &amp; hosts
                  </Link>
                  <Link to="/gifts?recipient=active" className="py-1 hover:text-[#762d3d] hover:translate-x-1 transition-all">
                    For active &amp; tech
                  </Link>
                </div>
              </div>
              <div>
                <h4 className="font-serif text-xl font-medium text-[#173f35] mb-3">
                  Gifts by budget
                </h4>
                <div className="flex flex-col space-y-1.5 text-[13px] text-[#4a554e]">
                  <Link to="/gifts?budget=under2000" className="py-1 hover:text-[#762d3d] hover:translate-x-1 transition-all">
                    Under KSh 2,000
                  </Link>
                  <Link to="/gifts?budget=2000to5000" className="py-1 hover:text-[#762d3d] hover:translate-x-1 transition-all">
                    KSh 2,000 – 5,000
                  </Link>
                  <Link to="/gifts?budget=over5000" className="py-1 hover:text-[#762d3d] hover:translate-x-1 transition-all">
                    KSh 5,000+
                  </Link>
                  <Link to="/gifts" className="py-1 font-semibold text-[#173f35] hover:text-[#762d3d] hover:translate-x-1 transition-all">
                    Full gift finder →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <Link
            to="/collections"
            className={`relative py-2 text-xs font-semibold tracking-[0.09em] uppercase transition-colors after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0.5 after:h-[1.5px] after:bg-[#762d3d] after:origin-left after:transition-transform after:duration-300 ${
              isNavActive('/collections')
                ? 'text-[#762d3d] after:scale-x-100'
                : 'text-[#2c3a32] hover:text-[#762d3d] after:scale-x-0 hover:after:scale-x-100'
            }`}
          >
            Collections
          </Link>

          {/* Christmas Mega Menu */}
          <div className="relative group">
            <Link
              to="/christmas"
              className={`relative py-2 text-xs font-semibold tracking-[0.09em] uppercase transition-colors inline-flex items-center gap-1 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0.5 after:h-[1.5px] after:bg-[#762d3d] after:origin-left after:transition-transform after:duration-300 ${
                isNavActive('/christmas')
                  ? 'text-[#762d3d] after:scale-x-100'
                  : 'text-[#2c3a32] hover:text-[#762d3d] after:scale-x-0 group-hover:after:scale-x-100'
              }`}
            >
              Christmas
            </Link>
            <div className="absolute top-full left-1/2 -translate-x-1/2 translate-y-2 w-[520px] bg-[#fffdf8] border border-[#e5dfd2] rounded shadow-[0_18px_44px_rgba(20,42,32,0.11)] p-6 grid grid-cols-2 gap-6 opacity-0 invisible pointer-events-none group-hover:opacity-100 group-hover:visible group-hover:pointer-events-auto group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:visible group-focus-within:pointer-events-auto group-focus-within:translate-y-0 transition-all duration-200 z-50">
              <div>
                <h4 className="font-serif text-xl font-medium text-[#173f35] mb-3">
                  Christmas at TheChrismassFrost
                </h4>
                <div className="flex flex-col space-y-1.5 text-[13px] text-[#4a554e]">
                  <Link to="/christmas" className="py-1 hover:text-[#762d3d] hover:translate-x-1 transition-all">
                    Christmas destination
                  </Link>
                  <Link to="/collections/christmas-home" className="py-1 hover:text-[#762d3d] hover:translate-x-1 transition-all">
                    The Christmas home
                  </Link>
                  <Link to="/gifts" className="py-1 hover:text-[#762d3d] hover:translate-x-1 transition-all">
                    Gift finder
                  </Link>
                  <Link to="/offers" className="py-1 hover:text-[#762d3d] hover:translate-x-1 transition-all">
                    Seasonal offers
                  </Link>
                </div>
              </div>
              <div className="bg-[#f5f1e8] p-5 rounded flex flex-col justify-center">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#762d3d]">
                  Make it memorable
                </span>
                <strong className="font-serif text-2xl font-medium text-[#173f35] leading-tight my-2">
                  A little magic goes a long way.
                </strong>
                <span className="text-xs text-[#677068]">
                  Free Nairobi delivery on orders above {formatKes(freeDeliveryThreshold)}.
                </span>
              </div>
            </div>
          </div>

          <Link
            to="/offers"
            className={`relative py-2 text-xs font-semibold tracking-[0.09em] uppercase transition-colors after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0.5 after:h-[1.5px] after:bg-[#762d3d] after:origin-left after:transition-transform after:duration-300 ${
              isNavActive('/offers')
                ? 'text-[#762d3d] after:scale-x-100'
                : 'text-[#2c3a32] hover:text-[#762d3d] after:scale-x-0 hover:after:scale-x-100'
            }`}
          >
            Offers
          </Link>
        </nav>
      </header>

      {/* Main Page Content */}
      <main id="main-content" className="flex-1 pb-[74px] md:pb-0">
        <Outlet />
      </main>

      {/* Dark Forest Editorial Footer */}
      <footer className="bg-[#102b24] text-[#e8e9df] px-6 sm:px-7 pt-14 pb-24 md:pb-8">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr] gap-9">
          <div>
            <Link
              to="/"
              className="inline-block font-serif text-2xl font-semibold tracking-[0.12em] text-white leading-none"
            >
              THECHRISMASSFROST
              <small className="block font-sans text-[10px] font-semibold tracking-[0.28em] text-[#d9bc82] mt-1.5">
                THE CHRISTMAS EDITION
              </small>
            </Link>
            <p className="text-[#c0cabf] text-[13px] leading-[1.8] max-w-[330px] mt-3.5 mb-4">
              A considered destination for thoughtful gifts, festive home pieces and the little
              moments that make the season meaningful.
            </p>
            <div className="flex flex-wrap gap-2" aria-label="Accepted payment methods">
              {['M-PESA', 'VISA', 'MASTERCARD', 'AIRTEL MONEY'].map((pill) => (
                <span
                  key={pill}
                  className="border border-white/20 rounded-[3px] px-2.5 py-1 text-[11px] font-semibold tracking-[0.06em] text-[#e6e8df] bg-white/5"
                >
                  {pill}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-serif text-xl font-medium text-white mb-4">Discover</h4>
            <ul className="space-y-1 text-[13px] text-[#c7d0c7]">
              <li><Link to="/shop" className="inline-flex min-h-9 items-center hover:text-[#d9bc82] transition-colors">Shop all</Link></li>
              <li><Link to="/shop?category=Home%20%26%20Living" className="inline-flex min-h-9 items-center hover:text-[#d9bc82] transition-colors">Home &amp; living</Link></li>
              <li><Link to="/gifts" className="inline-flex min-h-9 items-center hover:text-[#d9bc82] transition-colors">Gift finder</Link></li>
              <li><Link to="/collections" className="inline-flex min-h-9 items-center hover:text-[#d9bc82] transition-colors">Collections</Link></li>
              <li><Link to="/offers" className="inline-flex min-h-9 items-center hover:text-[#d9bc82] transition-colors">Seasonal offers</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-xl font-medium text-white mb-4">Customer care</h4>
            <ul className="space-y-1 text-[13px] text-[#c7d0c7]">
              <li><Link to="/support" className="inline-flex min-h-9 items-center hover:text-[#d9bc82] transition-colors">Contact &amp; support</Link></li>
              <li><Link to="/track" className="inline-flex min-h-9 items-center hover:text-[#d9bc82] transition-colors">Track your order</Link></li>
              <li><Link to="/support#delivery" className="inline-flex min-h-9 items-center hover:text-[#d9bc82] transition-colors">Delivery timelines</Link></li>
              <li><Link to="/support#returns" className="inline-flex min-h-9 items-center hover:text-[#d9bc82] transition-colors">Returns &amp; exchanges</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-xl font-medium text-white mb-4">Account &amp; Edit</h4>
            <ul className="space-y-1 text-[13px] text-[#c7d0c7]">
              <li><Link to="/christmas" className="inline-flex min-h-9 items-center hover:text-[#d9bc82] transition-colors">Christmas 2026 edit</Link></li>
              <li><Link to="/account" className="inline-flex min-h-9 items-center hover:text-[#d9bc82] transition-colors">My account</Link></li>
              <li><Link to="/wishlist" className="inline-flex min-h-9 items-center hover:text-[#d9bc82] transition-colors">Saved wishlist</Link></li>
              <li><Link to="/staff/login" className="inline-flex min-h-9 items-center hover:text-[#d9bc82] transition-colors">Staff portal</Link></li>
            </ul>
          </div>
        </div>

        <div className="max-w-[1280px] mx-auto mt-10 pt-5 border-t border-white/15 text-[#aeb9ae] text-xs flex flex-wrap justify-between gap-3">
          <span>© 2026 TheChrismassFrost. All rights reserved.</span>
          <span>Nairobi, Kenya · Made for meaningful moments.</span>
        </div>
      </footer>

      {/* Persistent Mobile Bottom Navigation */}
      <nav
        aria-label="Primary mobile navigation"
        className="md:hidden fixed left-0 right-0 bottom-0 z-40 bg-[#fffdf8]/98 backdrop-blur-md border-t border-[#e5dfd2] shadow-[0_-6px_22px_rgba(18,38,29,0.07)] grid grid-cols-5"
      >
        {[
          { to: '/', label: 'Home', icon: Home, active: isNavActive('/') },
          { to: '/shop', label: 'Shop', icon: LayoutGrid, active: isNavActive('/shop') },
          { to: '/gifts', label: 'Gifts', icon: Gift, active: isNavActive('/gifts') },
          { to: '/wishlist', label: 'Saved', icon: Heart, active: isNavActive('/wishlist'), badge: wishlistIds.length },
          { to: '/account', label: 'Account', icon: User, active: isNavActive('/account') },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={item.active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[58px] text-[10px] font-semibold tracking-[0.04em] transition-colors ${
                item.active ? 'text-[#173f35]' : 'text-[#677068]'
              }`}
            >
              {item.active && (
                <span className="absolute top-0 left-[22%] right-[22%] h-0.5 bg-[#173f35] rounded-b" />
              )}
              <Icon className="w-[19px] h-[19px]" aria-hidden="true" />
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="absolute top-1.5 right-[calc(50%-18px)] bg-[#762d3d] text-white rounded-full text-[9px] font-bold min-w-[16px] h-[16px] px-1 inline-flex items-center justify-center tabular-nums">
                  {item.badge}
                </span>
              )}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-[#102b24]/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-[min(86vw,340px)] h-full bg-[#fffdf8] border-r border-[#e5dfd2] flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#e5dfd2]">
              <span className="font-serif text-lg font-semibold tracking-[0.1em] text-[#173f35]">
                THECHRISMASSFROST
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="w-11 h-11 rounded-full inline-flex items-center justify-center text-[#173f35] hover:bg-[#f5f1e8]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-3 divide-y divide-[#e5dfd2]">
              {[
                { to: '/', label: 'Home' },
                { to: '/shop', label: 'Shop all' },
                { to: '/gifts', label: 'Gift finder' },
                { to: '/collections', label: 'Collections' },
                { to: '/christmas', label: 'Christmas 2026' },
                { to: '/offers', label: 'Seasonal offers' },
                { to: '/wishlist', label: 'Wishlist' },
                { to: '/cart', label: 'Shopping bag' },
                { to: '/track', label: 'Track order' },
                { to: '/account', label: 'My account' },
                { to: '/support', label: 'Delivery & support' },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between min-h-12 text-sm font-medium text-[#173f35] hover:text-[#762d3d]"
                >
                  <span>{link.label}</span>
                  <ArrowRight className="w-4 h-4 text-[#b89555]" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over Mini-Cart / Shopping Bag Drawer */}
      {bagDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#102b24]/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
          onClick={() => setBagDrawerOpen(false)}
        >
          <div
            className="w-[min(92vw,420px)] h-full bg-[#fffdf8] border-l border-[#e5dfd2] flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#e5dfd2]">
              <h3 className="font-serif text-2xl font-medium text-[#173f35]">
                Your shopping bag
              </h3>
              <button
                type="button"
                onClick={() => setBagDrawerOpen(false)}
                aria-label="Close shopping bag"
                className="w-11 h-11 rounded-full inline-flex items-center justify-center text-[#173f35] hover:bg-[#f5f1e8]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {cartEntries.length > 0 && (
                <div className="bg-[#f5f1e8] border border-[#e5dfd2] rounded p-3.5 mb-4 text-xs text-[#173f35]">
                  {remainingForFreeDelivery > 0 ? (
                    <span>
                      Add <strong className="tabular-nums">{formatKes(remainingForFreeDelivery)}</strong> more for{' '}
                      <strong>complimentary Nairobi delivery</strong>.
                    </span>
                  ) : (
                    <span>
                      ✦ You’ve unlocked <strong>complimentary Nairobi delivery</strong>!
                    </span>
                  )}
                  <div className="h-1.5 bg-[#dfd8c8] rounded-full overflow-hidden mt-2">
                    <div
                      className="h-full bg-gradient-to-r from-[#173f35] to-[#b89555] rounded-full transition-all duration-300"
                      style={{ width: `${freeDeliveryPct}%` }}
                    />
                  </div>
                </div>
              )}

              {cartEntries.length === 0 ? (
                <div className="text-center py-14 space-y-3">
                  <ShoppingBag className="w-10 h-10 mx-auto text-[#b89555]" aria-hidden="true" />
                  <p className="font-serif text-2xl text-[#173f35]">Your bag is empty</p>
                  <p className="text-xs text-[#677068] max-w-[240px] mx-auto">
                    Discover curated Christmas gifts, hampers, and home pieces delivered across Kenya.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setBagDrawerOpen(false)}
                    className="inline-flex items-center justify-center px-5 py-3 rounded bg-[#173f35] text-white text-xs font-semibold uppercase tracking-[0.1em] hover:bg-[#244e42] transition-colors"
                  >
                    Explore the shop
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-[#e5dfd2]">
                  {cartEntries.map((entry) => (
                    <div key={`${entry.productId}-${entry.variantId}`} className="py-4 flex gap-3.5">
                      <Link
                        to={`/product/${entry.product.slug}`}
                        onClick={() => setBagDrawerOpen(false)}
                        className="w-16 h-20 rounded overflow-hidden bg-[#f5f1e8] shrink-0"
                      >
                        <ProductArtwork
                          imageUrl={entry.product.imageUrl}
                          alt={entry.product.name}
                          className="w-full h-full object-cover"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/product/${entry.product.slug}`}
                          onClick={() => setBagDrawerOpen(false)}
                          className="font-serif text-lg font-medium text-[#173f35] leading-snug line-clamp-1 hover:text-[#762d3d]"
                        >
                          {entry.product.name}
                        </Link>
                        <p className="text-xs text-[#677068] mt-0.5">{entry.variant.label}</p>
                        <div className="flex items-center justify-between mt-2.5">
                          <div className="inline-flex items-center border border-[#e5dfd2] rounded bg-white">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${entry.product.name}`}
                              onClick={() =>
                                updateBagQty(entry.productId, entry.variantId, entry.quantity - 1)
                              }
                              className="w-8 h-8 inline-flex items-center justify-center text-[#173f35] hover:bg-[#f5f1e8]"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-semibold tabular-nums">
                              {entry.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${entry.product.name}`}
                              onClick={() =>
                                updateBagQty(entry.productId, entry.variantId, entry.quantity + 1)
                              }
                              className="w-8 h-8 inline-flex items-center justify-center text-[#173f35] hover:bg-[#f5f1e8]"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#1e2722] tabular-nums">
                              {formatKes(entry.lineTotal)}
                            </span>
                            <button
                              type="button"
                              aria-label={`Remove ${entry.product.name}`}
                              onClick={() => updateBagQty(entry.productId, entry.variantId, 0)}
                              className="w-8 h-8 inline-flex items-center justify-center text-[#762d3d] hover:bg-[#f5f1e8] rounded"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cartEntries.length > 0 && (
              <div className="border-t border-[#e5dfd2] bg-[#f5f1e8] px-5 py-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#4a554e]">Subtotal</span>
                  <strong className="text-base text-[#173f35] tabular-nums">
                    {formatKes(cartSubtotal)}
                  </strong>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/cart"
                    onClick={() => setBagDrawerOpen(false)}
                    className="min-h-11 rounded border border-[#173f35] text-[#173f35] text-xs font-semibold uppercase tracking-[0.1em] inline-flex items-center justify-center hover:bg-[#173f35] hover:text-white transition-colors"
                  >
                    View bag
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={() => setBagDrawerOpen(false)}
                    className="min-h-11 rounded bg-[#173f35] text-white text-xs font-semibold uppercase tracking-[0.1em] inline-flex items-center justify-center hover:bg-[#244e42] transition-colors"
                  >
                    Checkout
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-4 bottom-[74px] md:bottom-6 z-[60] px-4 py-3 rounded shadow-lg text-xs font-semibold tracking-wide text-white ${
            toast.error ? 'bg-[#762d3d]' : 'bg-[#173f35]'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

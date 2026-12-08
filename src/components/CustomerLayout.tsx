import { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Heart, Home, Menu, Search, ShoppingBag, Store, User, X } from 'lucide-react';
import { useDemoStore } from '../context/DemoStoreContext';
import { PRODUCT_CATEGORIES } from '../types/store';

const DISCOVERY_LINKS: readonly { view: string; label: string; badge?: string }[] = [
  { view: 'new', label: 'New Arrivals' },
  { view: 'deals', label: 'Top Deals', badge: 'Hot' },
  { view: 'bestsellers', label: 'Featured Picks' },
];

export function CustomerLayout() {
  const { state, bagCount, wishlistIds, toast } = useDemoStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopCategoryOpen, setDesktopCategoryOpen] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');
  const [isMobileHeaderHidden, setIsMobileHeaderHidden] = useState(false);
  const lastScrollYRef = useRef(0);
  const downwardDeltaRef = useRef(0);
  const upwardDeltaRef = useRef(0);
  const isHiddenRef = useRef(false);
  const desktopCategoryRef = useRef<HTMLDivElement>(null);
  const desktopCategoryButtonRef = useRef<HTMLButtonElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const shopParams = new URLSearchParams(location.search);
  const isShopRoute = location.pathname === '/shop';
  const activeCategory = isShopRoute ? shopParams.get('category') : null;
  const activeView =
    isShopRoute && !activeCategory && !shopParams.has('q') ? shopParams.get('view') : null;
  const isShopAllActive =
    isShopRoute &&
    !shopParams.has('category') &&
    !shopParams.has('view') &&
    !shopParams.has('q');

  useEffect(() => {
    if (!desktopCategoryOpen) return;

    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !desktopCategoryRef.current?.contains(event.target)) {
        setDesktopCategoryOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDesktopCategoryOpen(false);
        desktopCategoryButtonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', closeOnOutsidePointer);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [desktopCategoryOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        mobileMenuButtonRef.current?.focus();
      }
    };

    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    setDesktopCategoryOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = headerSearch.trim();
    setMobileMenuOpen(false);
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop');
  };

  useEffect(() => {
    isHiddenRef.current = false;
    setIsMobileHeaderHidden(false);
    lastScrollYRef.current = Math.max(0, window.scrollY);
    downwardDeltaRef.current = 0;
    upwardDeltaRef.current = 0;
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (mobileMenuOpen) {
      isHiddenRef.current = false;
      setIsMobileHeaderHidden(false);
      downwardDeltaRef.current = 0;
      upwardDeltaRef.current = 0;
    } else {
      lastScrollYRef.current = Math.max(0, window.scrollY);
      downwardDeltaRef.current = 0;
      upwardDeltaRef.current = 0;
    }
  }, [mobileMenuOpen]);

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    let rafId: number | null = null;

    const updateHeaderVisibility = () => {
      rafId = null;
      if (!mobileQuery.matches || mobileMenuOpen) {
        if (isHiddenRef.current) {
          isHiddenRef.current = false;
          setIsMobileHeaderHidden(false);
        }
        return;
      }

      const currentY = Math.max(0, window.scrollY);
      const delta = currentY - lastScrollYRef.current;
      lastScrollYRef.current = currentY;

      if (currentY <= 80) {
        downwardDeltaRef.current = 0;
        upwardDeltaRef.current = 0;
        if (isHiddenRef.current) {
          isHiddenRef.current = false;
          setIsMobileHeaderHidden(false);
        }
        return;
      }

      if (delta > 0) {
        upwardDeltaRef.current = 0;
        downwardDeltaRef.current += delta;
        if (downwardDeltaRef.current >= 10 && !isHiddenRef.current) {
          isHiddenRef.current = true;
          setIsMobileHeaderHidden(true);
        }
      } else if (delta < 0) {
        downwardDeltaRef.current = 0;
        upwardDeltaRef.current += Math.abs(delta);
        if (upwardDeltaRef.current >= 16 && isHiddenRef.current) {
          isHiddenRef.current = false;
          setIsMobileHeaderHidden(false);
        }
      }
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateHeaderVisibility);
    };

    const handleBreakpointChange = (e: MediaQueryListEvent) => {
      if (!e.matches) {
        isHiddenRef.current = false;
        setIsMobileHeaderHidden(false);
        downwardDeltaRef.current = 0;
        upwardDeltaRef.current = 0;
      } else {
        lastScrollYRef.current = Math.max(0, window.scrollY);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    mobileQuery.addEventListener('change', handleBreakpointChange);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      mobileQuery.removeEventListener('change', handleBreakpointChange);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [mobileMenuOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#24221f] pb-16 md:pb-0">
      <div className="bg-[#173d2d] px-4 py-1.5 text-[11px] text-white">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
          <span className="sm:hidden">Prices in KES • Kenya Demo Store</span>
          <span className="hidden sm:inline">Christmas shopping for Kenya · Prices in KES · Local demo data</span>
          <Link
            to="/track"
            className="hidden sm:inline border-l border-white/30 pl-5 hover:underline"
          >
            Track Order
          </Link>
          <Link
            to="/support"
            className="hidden sm:inline border-l border-white/30 pl-5 hover:underline"
          >
            Help Center
          </Link>
        </div>
      </div>

      {/* Main Storefront Header & Discovery Row */}
      <header
        inert={isMobileHeaderHidden}
        className={`sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#e9e6df] transition-transform duration-250 ease-out md:translate-y-0 ${
          isMobileHeaderHidden
            ? '-translate-y-full pointer-events-none md:pointer-events-auto'
            : 'translate-y-0'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="py-2.5 md:py-3 md:min-h-[72px] flex flex-wrap md:flex-nowrap items-center justify-between gap-x-2 gap-y-2.5 md:gap-8 md:border-b md:border-[#e9e6df]">
            {/* Brand Shield Emblem + THECHRISMASSFROST Wordmark */}
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center gap-1.5 min-[360px]:gap-2 sm:gap-2.5 text-[12px] min-[360px]:text-[14px] sm:text-[20px] font-extrabold tracking-[0.06em] min-[360px]:tracking-[0.10em] sm:tracking-[0.18em] text-[#24221f] whitespace-nowrap shrink-0"
            >
              <span
                className="w-6 h-6 bg-[#24221f] text-white text-xs font-bold grid place-items-center tracking-normal"
                style={{ clipPath: 'polygon(0 0, 100% 0, 100% 70%, 50% 100%, 0 70%)' }}
                aria-hidden="true"
              >
                T
              </span>
              <span>THECHRISTMASFROST</span>
            </Link>

            {/* Centered Search Form */}
            <form
              onSubmit={handleSearchSubmit}
              className="order-3 md:order-2 w-full md:flex-1 max-w-[600px] min-h-11 flex border border-[#d9d6d0] rounded-[5px] overflow-hidden bg-white focus-within:border-[#24221f]"
            >
              <input
                type="search"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                placeholder="Search products, brands and more..."
                aria-label="Search products"
                className="flex-1 min-w-0 px-3 sm:px-3.5 text-sm text-[#24221f] placeholder:text-[#8a837a] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Search catalog"
                className="w-11 sm:w-12 bg-[#24221f] text-white flex items-center justify-center hover:bg-[#3a3631] transition-colors cursor-pointer shrink-0"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>

            {/* Right Utility Links: Account, Wishlist, Cart, Menu */}
            <div className="order-2 md:order-3 flex items-center gap-1.5 sm:gap-6 shrink-0">
              <Link
                to="/account"
                aria-label="Account"
                onClick={() => setMobileMenuOpen(false)}
                className="hidden md:flex w-9 h-9 sm:w-auto sm:h-auto items-center justify-center sm:flex-col sm:gap-0.5 text-[11px] font-medium text-[#24221f] hover:text-[#b18b58] transition-colors whitespace-nowrap rounded-[5px]"
              >
                <User className="w-[18px] h-[18px]" aria-hidden="true" />
                <span className="hidden sm:inline">Account</span>
              </Link>

              <Link
                to="/wishlist"
                aria-label={`Wishlist (${wishlistIds.length})`}
                onClick={() => setMobileMenuOpen(false)}
                className="relative hidden md:flex w-9 h-9 sm:w-auto sm:h-auto items-center justify-center sm:flex-col sm:gap-0.5 text-[11px] font-medium text-[#24221f] hover:text-[#b18b58] transition-colors whitespace-nowrap rounded-[5px]"
              >
                <Heart className="w-[18px] h-[18px]" aria-hidden="true" />
                <span className="hidden sm:inline">Wishlist</span>
                {wishlistIds.length > 0 && (
                  <span className="absolute -top-1 -right-1 sm:-top-1 sm:-right-2 bg-[#24221f] text-white text-[9px] font-semibold rounded-full min-w-[18px] h-[18px] px-1 grid place-items-center tabular-nums">
                    {wishlistIds.length}
                  </span>
                )}
              </Link>

              <Link
                to="/cart"
                aria-label={`Cart (${bagCount})`}
                onClick={() => setMobileMenuOpen(false)}
                className="relative hidden md:flex w-9 h-9 sm:w-auto sm:h-auto items-center justify-center sm:flex-col sm:gap-0.5 text-[11px] font-medium text-[#24221f] hover:text-[#b18b58] transition-colors whitespace-nowrap rounded-[5px]"
              >
                <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
                <span className="hidden sm:inline">Cart</span>
                <span className="absolute -top-1 -right-1 sm:-top-1 sm:-right-2 bg-[#24221f] text-white text-[9px] font-semibold rounded-full min-w-[18px] h-[18px] px-1 grid place-items-center tabular-nums">
                  {bagCount}
                </span>
              </Link>

              <button
                ref={mobileMenuButtonRef}
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-catalog-navigation"
                className="md:hidden w-9 h-9 flex items-center justify-center border border-[#d9d6d0] rounded-[5px] text-[#24221f] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-offset-2"
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Menu className="w-5 h-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Secondary Category & Discovery Nav Row */}
          <nav
            aria-label="Shop navigation"
            className="hidden md:flex h-12 items-center gap-5 text-[13px] text-[#4f4b45] whitespace-nowrap"
          >
            <div className="relative shrink-0" ref={desktopCategoryRef}>
              <button
                ref={desktopCategoryButtonRef}
                type="button"
                aria-expanded={desktopCategoryOpen}
                aria-controls="desktop-category-menu"
                onClick={() => setDesktopCategoryOpen((open) => !open)}
                className={`inline-flex min-h-11 items-center gap-2 rounded px-2.5 font-semibold transition-colors hover:text-[#765832] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-offset-2 ${
                  isShopRoute ? 'text-[#765832]' : 'text-[#24221f]'
                }`}
              >
                Shop by category
                <ChevronDown
                  aria-hidden="true"
                  className={`h-4 w-4 transition-transform ${desktopCategoryOpen ? 'rotate-180' : ''}`}
                />
              </button>
              <div
                id="desktop-category-menu"
                className={`absolute left-0 top-full z-50 mt-1.5 w-80 rounded-lg border border-[#e9e6df] bg-white p-3 shadow-[0_12px_30px_rgba(36,34,31,0.12)] ${
                  desktopCategoryOpen ? 'block' : 'hidden'
                }`}
              >
                <div className="mb-2 flex items-center justify-between gap-3 px-1">
                  <p className="text-sm font-semibold text-[#24221f]">Shop by category</p>
                  <Link
                    to="/shop"
                    aria-current={isShopAllActive ? 'page' : undefined}
                    onClick={() => setDesktopCategoryOpen(false)}
                    className={`rounded px-2 py-1 text-xs font-semibold transition-colors hover:bg-[#f5f2eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-offset-2 ${
                      isShopAllActive ? 'text-[#765832]' : 'text-[#5e5a54]'
                    }`}
                  >
                    Shop all
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {PRODUCT_CATEGORIES.map((category) => {
                    const isActive = activeCategory === category;
                    return (
                      <Link
                        key={category}
                        to={`/shop?category=${encodeURIComponent(category)}`}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => setDesktopCategoryOpen(false)}
                        className={`flex min-h-10 items-center rounded px-2.5 text-[13px] transition-colors hover:bg-[#f5f2eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-inset ${
                          isActive
                            ? 'bg-[#f5f2eb] font-semibold text-[#765832]'
                            : 'text-[#4f4b45]'
                        }`}
                      >
                        {category}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
            <Link
              to="/#christmas-gift-guide"
              className="inline-flex min-h-11 shrink-0 items-center rounded px-2.5 font-semibold text-[#765832] transition-colors hover:text-[#8d4a3e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-offset-2"
            >
              Christmas Gift Guide
            </Link>
            {DISCOVERY_LINKS.map(({ view, label, badge }) => {
              const isActive = activeView === view;
              return (
                <Link
                  key={view}
                  to={`/shop?view=${view}`}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded px-2.5 font-medium transition-colors hover:text-[#765832] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-offset-2 ${
                    isActive ? 'text-[#765832] underline decoration-2 underline-offset-8' : ''
                  }`}
                >
                  {label}
                  {badge && (
                    <span
                      aria-hidden="true"
                      className="rounded-full bg-[#f7e9e5] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-[#9c4037]"
                    >
                      {badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

        </div>
      </header>

      {/* Mobile Overlay Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <nav
            id="mobile-catalog-navigation"
            aria-label="Mobile navigation"
            className="relative z-10 w-[320px] max-w-[88vw] h-full bg-white shadow-2xl flex flex-col"
          >
            <div className="px-4 py-3.5 border-b border-[#e9e6df] flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[15px] font-extrabold tracking-[0.16em] text-[#24221f]">
                <span
                  className="w-5 h-5 bg-[#24221f] text-white text-[10px] font-bold grid place-items-center tracking-normal"
                  style={{ clipPath: 'polygon(0 0, 100% 0, 100% 70%, 50% 100%, 0 70%)' }}
                  aria-hidden="true"
                >
                  T
                </span>
                <span>THECHRISTMASFROST</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  mobileMenuButtonRef.current?.focus();
                }}
                aria-label="Close navigation menu"
                className="w-9 h-9 flex items-center justify-center border border-[#d9d6d0] rounded-[5px] text-[#24221f] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-offset-2"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain p-4">
              <div className="space-y-2">
                <p className="px-1 text-xs font-semibold text-[#77736d]">Discover</p>
                <div className="grid grid-cols-2 gap-1.5">
                  <Link
                    to="/#christmas-gift-guide"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-11 items-center rounded bg-[#173d2d] px-3 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-inset"
                  >
                    Christmas Gift Guide
                  </Link>
                  <Link
                    to="/shop"
                    aria-current={isShopAllActive ? 'page' : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex min-h-11 items-center rounded px-3 text-sm font-medium transition-colors hover:bg-[#eee9df] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-inset ${
                      isShopAllActive ? 'bg-[#eee9df] text-[#765832]' : 'bg-[#f5f2eb] text-[#24221f]'
                    }`}
                  >
                    Shop all
                  </Link>
                  {DISCOVERY_LINKS.map(({ view, label, badge }) => {
                    const isActive = activeView === view;
                    return (
                      <Link
                        key={view}
                        to={`/shop?view=${view}`}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex min-h-11 items-center justify-between gap-1.5 rounded px-3 text-sm font-medium transition-colors hover:bg-[#eee9df] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-inset ${
                          isActive
                            ? 'bg-[#eee9df] text-[#765832]'
                            : 'bg-[#f5f2eb] text-[#24221f]'
                        }`}
                      >
                        <span>{label}</span>
                        {badge && (
                          <span
                            aria-hidden="true"
                            className="rounded-full bg-[#f7e9e5] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-[#9c4037]"
                          >
                            {badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <p className="px-1 text-xs font-semibold text-[#77736d]">Shop by category</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {PRODUCT_CATEGORIES.map((category) => {
                    const isActive = activeCategory === category;
                    return (
                      <Link
                        key={category}
                        to={`/shop?category=${encodeURIComponent(category)}`}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex min-h-11 items-center rounded px-3 text-sm font-medium transition-colors hover:bg-[#eee9df] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-inset ${
                          isActive
                            ? 'bg-[#eee9df] text-[#765832]'
                            : 'bg-[#f5f2eb] text-[#24221f]'
                        }`}
                      >
                        {category}
                      </Link>
                    );
                  })}
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-1.5 border-t border-[#e9e6df] pt-3">
                <Link
                  to="/track"
                  aria-current={location.pathname.startsWith('/track') ? 'page' : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex min-h-11 items-center rounded px-3 text-sm font-medium transition-colors hover:bg-[#f5f2eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-inset ${
                    location.pathname.startsWith('/track')
                      ? 'bg-[#f5f2eb] text-[#765832]'
                      : 'text-[#4f4b45]'
                  }`}
                >
                  Track Order
                </Link>
                <Link
                  to="/support"
                  aria-current={location.pathname === '/support' ? 'page' : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex min-h-11 items-center rounded px-3 text-sm font-medium transition-colors hover:bg-[#f5f2eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-inset ${
                    location.pathname === '/support'
                      ? 'bg-[#f5f2eb] text-[#765832]'
                      : 'text-[#4f4b45]'
                  }`}
                >
                  Help Center
                </Link>
              </div>
            </div>
          </nav>
        </div>
      )}

      {/* Top-Right Toast Stack */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-5 top-5 z-50 px-4 py-3 rounded-[7px] text-xs font-medium text-white shadow-[0_14px_40px_rgba(35,31,26,0.16)] ${
            toast.error ? 'bg-[#a83f38]' : 'bg-[#24221f]'
          }`}
        >
          {toast.message}
        </div>
      )}

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Dark 5-Column POC Footer (Single-Retailer Honesty + Discreet /staff Switch) */}
      <footer className="bg-[#1f1e1c] text-white mt-12 pt-10 pb-6 px-4 sm:px-8">
        <div className="max-w-[1440px] mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 text-xs">
            <div className="col-span-2 md:col-span-1 space-y-2.5">
              <div className="inline-flex items-center gap-2 text-base font-extrabold tracking-[0.18em] text-white">
                <span
                  className="w-5 h-5 bg-white text-[#24221f] text-[11px] font-bold grid place-items-center tracking-normal"
                  style={{ clipPath: 'polygon(0 0, 100% 0, 100% 70%, 50% 100%, 0 70%)' }}
                  aria-hidden="true"
                >
                  T
                </span>
                <span>THECHRISTMASFROST</span>
              </div>
              <p className="text-[11px] text-[#c8c4bd] leading-relaxed">
                Single-retailer online store demo for Kenya (KES). Quality products for everyday
                living.
              </p>
              <p className="text-[10px] text-[#9c9890]">{state.settings.placeholderAddress}</p>
            </div>

            <div className="space-y-0.5 sm:space-y-1.5">
              <h4 className="text-xs font-semibold text-white mb-2.5">Shop</h4>
              <Link to="/shop" className="flex min-h-11 sm:min-h-0 sm:py-0.5 items-center text-[11px] text-[#c8c4bd] hover:text-white">
                All Categories
              </Link>
              <Link
                to="/shop?view=deals"
                className="flex min-h-11 sm:min-h-0 sm:py-0.5 items-center text-[11px] text-[#c8c4bd] hover:text-white"
              >
                Top Deals
              </Link>
              <Link
                to="/shop?view=new"
                className="flex min-h-11 sm:min-h-0 sm:py-0.5 items-center text-[11px] text-[#c8c4bd] hover:text-white"
              >
                New Arrivals
              </Link>
              <Link
                to="/shop?view=bestsellers"
                className="flex min-h-11 sm:min-h-0 sm:py-0.5 items-center text-[11px] text-[#c8c4bd] hover:text-white"
              >
                Featured Picks
              </Link>
              <Link to="/wishlist" className="flex min-h-11 sm:min-h-0 sm:py-0.5 items-center text-[11px] text-[#c8c4bd] hover:text-white">
                Wishlist
              </Link>
            </div>

            <div className="space-y-0.5 sm:space-y-1.5">
              <h4 className="text-xs font-semibold text-white mb-2.5">Customer Service</h4>
              <Link to="/support" className="flex min-h-11 sm:min-h-0 sm:py-0.5 items-center text-[11px] text-[#c8c4bd] hover:text-white">
                Help Center
              </Link>
              <Link to="/track" className="flex min-h-11 sm:min-h-0 sm:py-0.5 items-center text-[11px] text-[#c8c4bd] hover:text-white">
                Track Order
              </Link>
              <Link to="/track" className="flex min-h-11 sm:min-h-0 sm:py-0.5 items-center text-[11px] text-[#c8c4bd] hover:text-white">
                Returns &amp; Refunds
              </Link>
              <Link to="/cart" className="flex min-h-11 sm:min-h-0 sm:py-0.5 items-center text-[11px] text-[#c8c4bd] hover:text-white">
                Shipping Info
              </Link>
              <Link to="/account" className="flex min-h-11 sm:min-h-0 sm:py-0.5 items-center text-[11px] text-[#c8c4bd] hover:text-white">
                My Account
              </Link>
            </div>

            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold text-white mb-2.5">Demo &amp; Policies</h4>
              <p className="text-[11px] text-[#c8c4bd]">
                All prices (KES), reviews, M-Pesa references &amp; legal notices are placeholders.
              </p>
              <p className="text-[11px] text-[#c8c4bd]">
                Contact: {state.settings.placeholderSupportEmail}
              </p>
              <p className="text-[11px] text-[#c8c4bd]">{state.settings.placeholderSupportPhone}</p>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-white mb-2.5">Internal Operations</h4>
              <p className="text-[11px] text-[#c8c4bd] leading-relaxed">
                Verify manual M-Pesa payments, adjust stock, and configure Kenyan delivery zones.
              </p>
              <Link
                to="/staff"
                className="inline-block px-3 py-1.5 rounded-[5px] bg-white text-[#24221f] text-[11px] font-semibold hover:bg-[#f5f2eb] transition-colors"
              >
                Open Staff Portal (/staff) →
              </Link>
            </div>
          </div>

          <div className="border-t border-[#45423d] mt-7 pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-[#aaa69e]">
            <span>© 2026 THECHRISTMASFROST Kenya (Demo Storefront). Local placeholder dataset only.</span>
            <span>Simulated Privacy · Placeholder Terms · Demo Cookie Notice</span>
          </div>
        </div>
      </footer>

      {/* Sticky Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-[#e9e6df] px-2 py-1.5"
      >
        <div className="grid grid-cols-5 items-center">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            aria-current={location.pathname === '/' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium transition-colors ${
              location.pathname === '/' ? 'text-[#173d2d] font-semibold' : 'text-[#5e5a54]'
            }`}
          >
            <Home className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Home</span>
          </Link>

          <Link
            to="/shop"
            onClick={() => setMobileMenuOpen(false)}
            aria-current={location.pathname.startsWith('/shop') ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium transition-colors ${
              location.pathname.startsWith('/shop') ? 'text-[#173d2d] font-semibold' : 'text-[#5e5a54]'
            }`}
          >
            <Store className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Shop</span>
          </Link>

          <Link
            to="/wishlist"
            onClick={() => setMobileMenuOpen(false)}
            aria-current={location.pathname.startsWith('/wishlist') ? 'page' : undefined}
            className={`relative flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium transition-colors ${
              location.pathname.startsWith('/wishlist') ? 'text-[#173d2d] font-semibold' : 'text-[#5e5a54]'
            }`}
          >
            <span className="relative">
              <Heart className="w-[18px] h-[18px]" aria-hidden="true" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-[#173d2d] text-white text-[9px] font-semibold rounded-full min-w-[16px] h-4 px-1 grid place-items-center tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
            </span>
            <span>Wishlist</span>
          </Link>

          <Link
            to="/cart"
            onClick={() => setMobileMenuOpen(false)}
            aria-current={location.pathname.startsWith('/cart') ? 'page' : undefined}
            className={`relative flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium transition-colors ${
              location.pathname.startsWith('/cart') ? 'text-[#173d2d] font-semibold' : 'text-[#5e5a54]'
            }`}
          >
            <span className="relative">
              <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
              {bagCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-[#173d2d] text-white text-[9px] font-semibold rounded-full min-w-[16px] h-4 px-1 grid place-items-center tabular-nums">
                  {bagCount}
                </span>
              )}
            </span>
            <span>Cart</span>
          </Link>

          <Link
            to="/account"
            onClick={() => setMobileMenuOpen(false)}
            aria-current={location.pathname.startsWith('/account') ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium transition-colors ${
              location.pathname.startsWith('/account') ? 'text-[#173d2d] font-semibold' : 'text-[#5e5a54]'
            }`}
          >
            <User className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Account</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}

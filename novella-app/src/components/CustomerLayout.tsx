import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronRight,
  Heart,
  Home,
  Menu,
  Search,
  ShoppingBag,
  Store,
  User,
  X,
} from 'lucide-react';
import { useDemoStore } from '../context/DemoStoreContext';
import { PRODUCT_CATEGORIES } from '../types/store';

const DISCOVERY_LINKS = [
  { view: 'new', to: '/shop?view=new', label: 'New Arrivals' },
  { view: 'deals', to: '/shop?view=deals', label: 'Top Deals' },
  { view: 'bestsellers', to: '/shop?view=bestsellers', label: 'Featured Picks' },
];

export function CustomerLayout() {
  const { state, bagCount, wishlistIds, toast } = useDemoStore();
  const navigate = useNavigate();
  const location = useLocation();
  const hideBottomNav = location.pathname.startsWith('/checkout');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCategoryView, setMobileCategoryView] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const mobileCloseButtonRef = useRef<HTMLButtonElement>(null);
  const mobileCategoryButtonRef = useRef<HTMLButtonElement>(null);
  const mobileCategoryBackButtonRef = useRef<HTMLButtonElement>(null);
  const shopParams = new URLSearchParams(location.search);
  const activeCategory = location.pathname === '/shop' ? shopParams.get('category') : null;
  const activeView =
    location.pathname === '/shop' && !activeCategory && !shopParams.has('q')
      ? shopParams.get('view')
      : null;
  const isShopAllActive =
    location.pathname === '/shop' &&
    !shopParams.has('category') &&
    !shopParams.has('view') &&
    !shopParams.has('q');
  const isGiftGuideActive =
    location.pathname === '/' && location.hash === '#christmas-gift-guide';
  const currentRoute = `${location.pathname}${location.search}${location.hash}`;
  const previousRouteRef = useRef(currentRoute);
  const previousMobileCategoryViewRef = useRef(mobileCategoryView);
  const previousMobileMenuOpenRef = useRef(mobileMenuOpen);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    mobileMenuButtonRef.current?.focus();
  };

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    mobileCloseButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMobileMenu();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusableElements = mobileMenuRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusableElements?.length) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      if (!mobileMenuRef.current?.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? lastElement : firstElement).focus();
      } else if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    const closeOnBack = () => closeMobileMenu();
    const closeOnDesktopResize = () => {
      if (window.matchMedia('(min-width: 768px)').matches) {
        setMobileMenuOpen(false);
        setMobileCategoryView(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('popstate', closeOnBack);
    window.addEventListener('resize', closeOnDesktopResize);
    return () => {
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.overflow = previousBodyOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('popstate', closeOnBack);
      window.removeEventListener('resize', closeOnDesktopResize);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (previousRouteRef.current === currentRoute) return;
    previousRouteRef.current = currentRoute;
    setMobileMenuOpen(false);
    setMobileCategoryView(false);
    if (previousMobileMenuOpenRef.current) {
      mobileMenuButtonRef.current?.focus();
    }
  }, [currentRoute]);

  useEffect(() => {
    if (
      mobileMenuOpen &&
      previousMobileMenuOpenRef.current &&
      previousMobileCategoryViewRef.current !== mobileCategoryView
    ) {
      (mobileCategoryView
        ? mobileCategoryBackButtonRef.current
        : mobileCategoryButtonRef.current
      )?.focus();
    }
    previousMobileCategoryViewRef.current = mobileCategoryView;
    previousMobileMenuOpenRef.current = mobileMenuOpen;
  }, [mobileCategoryView, mobileMenuOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = headerSearch.trim();
    setMobileMenuOpen(false);
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#24221f]">
      <div className="bg-[#173d2d] px-4 py-2 text-[11px] text-white">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
          <span>Christmas shopping for Kenya · Prices in KES · Local demo data</span>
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
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#e9e6df]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 py-1 md:flex md:flex-nowrap md:justify-between md:gap-8 md:py-3 md:min-h-[72px] md:border-b md:border-[#e9e6df]">
            {/* Brand Shield Emblem + THECHRISMASSFROST Wordmark */}
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex min-h-11 items-center gap-2 sm:gap-2.5 text-sm sm:text-[20px] font-extrabold tracking-[0.08em] sm:tracking-[0.18em] text-[#24221f] whitespace-nowrap shrink-0"
            >
              <span
                className="w-5 h-5 sm:w-6 sm:h-6 bg-[#24221f] text-white text-[10px] sm:text-xs font-bold grid place-items-center tracking-normal"
                style={{ clipPath: 'polygon(0 0, 100% 0, 100% 70%, 50% 100%, 0 70%)' }}
                aria-hidden="true"
              >
                T
              </span>
              <span>THECHRISMASSFROST</span>
            </Link>

            {/* Centered Search Form */}
            <form
              onSubmit={handleSearchSubmit}
              className="order-3 col-span-2 md:order-2 md:col-span-1 w-full md:flex-1 max-w-[600px] h-11 flex border border-[#d9d6d0] rounded-[5px] overflow-hidden bg-white focus-within:border-[#24221f]"
            >
              <input
                type="search"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                placeholder="Search products, brands and more..."
                aria-label="Search products"
                className="flex-1 min-w-0 px-3.5 text-sm text-[#24221f] placeholder:text-[#8a837a] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Search catalog"
                className="w-11 sm:w-12 bg-[#24221f] text-white flex items-center justify-center hover:bg-[#3a3631] transition-colors cursor-pointer shrink-0"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>

            {/* Right Utility Links: Account, Wishlist, Cart (Desktop) + Mobile Menu */}
            <div className="order-2 md:order-3 flex items-center justify-end md:gap-6 shrink-0">
              <div className="hidden md:flex items-center gap-6">
              <Link
                to="/account"
                onClick={() => setMobileMenuOpen(false)}
                className="min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[#24221f] hover:text-[#b18b58] transition-colors whitespace-nowrap"
              >
                <User className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>Account</span>
              </Link>

              <Link
                to="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="relative min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[#24221f] hover:text-[#b18b58] transition-colors whitespace-nowrap"
              >
                <Heart className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>Wishlist</span>
                {wishlistIds.length > 0 && (
                  <span className="absolute -top-1 -right-2 bg-[#24221f] text-white text-[9px] font-semibold rounded-full min-w-[16px] h-4 px-1 grid place-items-center tabular-nums">
                    {wishlistIds.length}
                  </span>
                )}
              </Link>

              <Link
                to="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="relative min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[#24221f] hover:text-[#b18b58] transition-colors whitespace-nowrap"
              >
                <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>Cart</span>
                <span className="absolute -top-1 -right-2 bg-[#24221f] text-white text-[9px] font-semibold rounded-full min-w-[16px] h-4 px-1 grid place-items-center tabular-nums">
                  {bagCount}
                </span>
              </Link>
              </div>

              <button
                ref={mobileMenuButtonRef}
                type="button"
                onClick={() => {
                  if (mobileMenuOpen) {
                    closeMobileMenu();
                  } else {
                    setMobileCategoryView(false);
                    setMobileMenuOpen(true);
                  }
                }}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-catalog-navigation"
                className="md:hidden w-11 h-11 flex items-center justify-center border border-[#d9d6d0] rounded-[5px] text-[#24221f] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-offset-2"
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
            aria-label="Catalog discovery navigation"
            className="hidden md:flex h-11 items-center gap-7 overflow-x-auto text-xs text-[#24221f] whitespace-nowrap"
          >
            <NavLink
              to="/shop"
              className="inline-flex min-h-11 items-center font-bold mr-2 hover:text-[#b18b58] transition-colors whitespace-nowrap shrink-0"
            >
              ☰ &nbsp; Categories
            </NavLink>
            <Link to="/#christmas-gift-guide" className="inline-flex min-h-11 items-center font-semibold text-[#765832] hover:text-[#8d4a3e] transition-colors shrink-0">
              Christmas Gift Guide
            </Link>
            <Link to="/shop?view=new" className="inline-flex min-h-11 items-center hover:text-[#b18b58] transition-colors shrink-0">
              New Arrivals
            </Link>
            <Link to="/shop?view=deals" className="inline-flex min-h-11 items-center hover:text-[#b18b58] transition-colors shrink-0">
              Top Deals <sup className="text-[#b94b42] font-semibold">Hot</sup>
            </Link>
            <Link
              to="/shop?view=bestsellers"
              className="inline-flex min-h-11 items-center hover:text-[#b18b58] transition-colors shrink-0"
            >
              Featured Picks
            </Link>
            <Link
              to="/shop?category=Home%20%26%20Living"
              className="hover:text-[#b18b58] transition-colors shrink-0"
            >
              Home Essentials
            </Link>
            <Link
              to="/shop?category=Electronics"
              className="hover:text-[#b18b58] transition-colors shrink-0"
            >
              Electronics
            </Link>
            <Link
              to="/shop?category=Fashion"
              className="hover:text-[#b18b58] transition-colors shrink-0"
            >
              Fashion
            </Link>
            <Link
              to="/shop?category=Beauty"
              className="hover:text-[#b18b58] transition-colors shrink-0"
            >
              Beauty
            </Link>
            <Link
              to="/shop?category=Baby%20%26%20Kids"
              className="hover:text-[#b18b58] transition-colors shrink-0"
            >
              Baby &amp; Kids
            </Link>
          </nav>

        </div>
      </header>

      {/* Mobile Overlay Drawer */}
      <div
        ref={mobileMenuRef}
        id="mobile-catalog-navigation"
        role="dialog"
        aria-modal={mobileMenuOpen}
        aria-label="Mobile navigation"
        aria-hidden={!mobileMenuOpen}
        inert={!mobileMenuOpen}
        className={`md:hidden fixed inset-0 z-50 flex justify-end transition-opacity duration-300 ease-out ${
          mobileMenuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div
          className={`fixed inset-0 bg-black/45 transition-opacity duration-300 ease-out ${
            mobileMenuOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={closeMobileMenu}
          aria-hidden="true"
        />
        <aside
          className={`relative z-10 flex h-[100dvh] w-[min(360px,100vw)] max-w-[88vw] flex-col bg-white pt-[env(safe-area-inset-top)] shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#e9e6df] px-4 py-2">
            <Link
              to="/"
              onClick={closeMobileMenu}
              className="inline-flex min-h-11 min-w-0 items-center gap-2 text-[13px] font-extrabold tracking-[0.08em] text-[#24221f]"
            >
              <span
                className="w-5 h-5 bg-[#24221f] text-white text-[10px] font-bold grid place-items-center tracking-normal"
                style={{ clipPath: 'polygon(0 0, 100% 0, 100% 70%, 50% 100%, 0 70%)' }}
                aria-hidden="true"
              >
                T
              </span>
              <span className="truncate">THECHRISMASSFROST</span>
            </Link>
            <button
              ref={mobileCloseButtonRef}
              type="button"
              onClick={closeMobileMenu}
              aria-label="Close navigation menu"
              className="h-11 w-11 shrink-0 flex items-center justify-center border border-[#d9d6d0] rounded-[5px] text-[#24221f] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-offset-2"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <nav
            aria-label="Mobile navigation"
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4"
          >
            {!mobileCategoryView ? (
              <>
                <div className="space-y-2">
                  <p className="px-1 text-xs font-semibold text-[#77736d]">Discover</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    <Link
                      to="/#christmas-gift-guide"
                      aria-current={isGiftGuideActive ? 'location' : undefined}
                      onClick={closeMobileMenu}
                      className={`flex min-h-11 items-center rounded bg-[#173d2d] px-3 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-inset ${
                        isGiftGuideActive ? 'underline decoration-2 underline-offset-4' : ''
                      }`}
                    >
                      Christmas Gift Guide
                    </Link>
                    <Link
                      to="/shop"
                      aria-current={isShopAllActive ? 'page' : undefined}
                      onClick={closeMobileMenu}
                      className={`flex min-h-11 items-center rounded px-3 text-sm font-medium transition-colors hover:bg-[#eee9df] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-inset ${
                        isShopAllActive
                          ? 'bg-[#eee9df] text-[#765832]'
                          : 'bg-[#f5f2eb] text-[#24221f]'
                      }`}
                    >
                      Shop all
                    </Link>
                    {DISCOVERY_LINKS.map(({ view, to, label }) => {
                      const isActive = activeView === view;
                      return (
                        <Link
                          key={to}
                          to={to}
                          aria-current={isActive ? 'page' : undefined}
                          onClick={closeMobileMenu}
                          className={`flex min-h-11 items-center rounded bg-[#f5f2eb] px-3 text-sm font-medium text-[#24221f] transition-colors hover:bg-[#eee9df] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-inset ${
                            isActive ? 'bg-[#eee9df] text-[#765832]' : ''
                          }`}
                        >
                          {label}
                        </Link>
                      );
                    })}
                  </div>
                </div>
                <div className="mt-4 border-t border-[#e9e6df] pt-3">
                  <button
                    ref={mobileCategoryButtonRef}
                    type="button"
                    onClick={() => setMobileCategoryView(true)}
                    className="flex min-h-11 w-full items-center justify-between rounded px-2 text-sm font-semibold text-[#24221f] hover:bg-[#f5f2eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-inset"
                  >
                    <span>Shop by category</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="mt-4 space-y-2 border-t border-[#e9e6df] pt-3">
                  <p className="px-1 text-xs font-semibold text-[#77736d]">Customer care</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    <Link
                      to="/track"
                      aria-current={location.pathname.startsWith('/track') ? 'page' : undefined}
                      onClick={closeMobileMenu}
                      className={`flex min-h-11 items-center rounded px-3 text-sm font-medium hover:bg-[#f5f2eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-inset ${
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
                      onClick={closeMobileMenu}
                      className={`flex min-h-11 items-center rounded px-3 text-sm font-medium hover:bg-[#f5f2eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-inset ${
                        location.pathname === '/support'
                          ? 'bg-[#f5f2eb] text-[#765832]'
                          : 'text-[#4f4b45]'
                      }`}
                    >
                      Help Center
                    </Link>
                  </div>
                </div>
              </>
            ) : (
              <div>
                <button
                  ref={mobileCategoryBackButtonRef}
                  type="button"
                  onClick={() => setMobileCategoryView(false)}
                  className="mb-3 inline-flex min-h-11 items-center gap-2 rounded px-2 text-sm font-semibold text-[#4f4b45] hover:bg-[#f5f2eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-inset"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back to menu
                </button>
                <h2 className="mb-2 px-2 text-base font-semibold text-[#24221f]">
                  Shop by category
                </h2>
                <div className="space-y-1">
                  {PRODUCT_CATEGORIES.map((category) => {
                    const isActive = activeCategory === category;
                    return (
                      <Link
                        key={category}
                        to={`/shop?category=${encodeURIComponent(category)}`}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={closeMobileMenu}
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
            )}
          </nav>

          <nav
            aria-label="Account and basket links"
            className="grid shrink-0 grid-cols-3 gap-1 border-t border-[#e9e6df] px-3 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]"
          >
            {[
              {
                to: '/account',
                label: 'Account',
                icon: User,
                current: location.pathname === '/account',
                count: undefined,
              },
              {
                to: '/wishlist',
                label: 'Wishlist',
                icon: Heart,
                current: location.pathname === '/wishlist',
                count: wishlistIds.length,
              },
              {
                to: '/cart',
                label: 'Cart',
                icon: ShoppingBag,
                current: location.pathname === '/cart',
                count: bagCount,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={item.current ? 'page' : undefined}
                  aria-label={
                    item.count === undefined ? item.label : `${item.label} (${item.count})`
                  }
                  onClick={closeMobileMenu}
                  className={`relative flex min-h-12 flex-col items-center justify-center gap-1 rounded text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b673f] focus-visible:ring-inset ${
                    item.current
                      ? 'bg-[#f5f2eb] text-[#765832]'
                      : 'text-[#4f4b45] hover:bg-[#f5f2eb]'
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.count !== undefined && item.count > 0 && (
                    <span className="absolute right-1/4 top-1 rounded-full bg-[#24221f] px-1 text-[9px] leading-4 text-white">
                      {item.count}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </aside>
      </div>

      {/* Responsive Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-20 left-4 right-4 sm:bottom-auto sm:left-auto sm:right-5 sm:top-5 z-50 px-4 py-3 rounded-[7px] text-xs font-medium text-white shadow-[0_14px_40px_rgba(35,31,26,0.16)] flex items-center justify-between gap-3 ${
            toast.error ? 'bg-[#a83f38]' : 'bg-[#24221f]'
          }`}
        >
          <span>{toast.message}</span>
        </div>
      )}

      <main className={`flex-1 ${hideBottomNav ? '' : 'pb-[calc(72px+env(safe-area-inset-bottom))] md:pb-0'}`}>
        <Outlet />
      </main>

      {!hideBottomNav && (
        <nav
          aria-label="Mobile bottom navigation"
          className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-[#e9e6df] pb-[env(safe-area-inset-bottom)]"
        >
          <div className="grid grid-cols-5 h-16">
            {[
              { to: '/', label: 'Home', icon: Home, end: true },
              { to: '/shop', label: 'Shop', icon: Store, end: false },
              { to: '/wishlist', label: 'Wishlist', icon: Heart, badge: wishlistIds.length, end: false },
              { to: '/cart', label: 'Cart', icon: ShoppingBag, badge: bagCount, end: false },
              { to: '/account', label: 'Account', icon: User, end: false },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[10px] font-medium transition-colors ${
                      isActive ? 'text-[#24221f] font-semibold' : 'text-[#77736d]'
                    }`
                  }
                >
                  <span className="relative">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="absolute -top-1.5 -right-2.5 bg-[#24221f] text-white text-[9px] font-semibold rounded-full min-w-[16px] h-4 px-1 grid place-items-center tabular-nums">
                        {item.badge}
                      </span>
                    )}
                  </span>
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>
      )}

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
                <span>THECHRISMASSFROST</span>
              </div>
              <p className="text-[11px] text-[#c8c4bd] leading-relaxed">
                Single-retailer online store demo for Kenya (KES). Quality products for everyday
                living.
              </p>
              <p className="text-[10px] text-[#9c9890]">{state.settings.placeholderAddress}</p>
            </div>

            <div className="space-y-1">
              <h4 className="text-xs font-semibold text-white mb-2.5">Shop</h4>
              <Link to="/shop" className="block py-1.5 sm:py-0.5 text-[11px] text-[#c8c4bd] hover:text-white">
                All Categories
              </Link>
              <Link
                to="/shop?view=deals"
                className="block py-1.5 sm:py-0.5 text-[11px] text-[#c8c4bd] hover:text-white"
              >
                Top Deals
              </Link>
              <Link
                to="/shop?view=new"
                className="block py-1.5 sm:py-0.5 text-[11px] text-[#c8c4bd] hover:text-white"
              >
                New Arrivals
              </Link>
              <Link
                to="/shop?view=bestsellers"
                className="block py-1.5 sm:py-0.5 text-[11px] text-[#c8c4bd] hover:text-white"
              >
                Featured Picks
              </Link>
              <Link to="/wishlist" className="block py-1.5 sm:py-0.5 text-[11px] text-[#c8c4bd] hover:text-white">
                Wishlist
              </Link>
            </div>

            <div className="space-y-1">
              <h4 className="text-xs font-semibold text-white mb-2.5">Customer Service</h4>
              <Link to="/support" className="block py-1.5 sm:py-0.5 text-[11px] text-[#c8c4bd] hover:text-white">
                Help Center
              </Link>
              <Link to="/track" className="block py-1.5 sm:py-0.5 text-[11px] text-[#c8c4bd] hover:text-white">
                Track Order
              </Link>
              <Link to="/track" className="block py-1.5 sm:py-0.5 text-[11px] text-[#c8c4bd] hover:text-white">
                Returns &amp; Refunds
              </Link>
              <Link to="/cart" className="block py-1.5 sm:py-0.5 text-[11px] text-[#c8c4bd] hover:text-white">
                Shipping Info
              </Link>
              <Link to="/account" className="block py-1.5 sm:py-0.5 text-[11px] text-[#c8c4bd] hover:text-white">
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
            <span>© 2026 THECHRISMASSFROST Kenya (Demo Storefront). Local placeholder dataset only.</span>
            <span>Simulated Privacy · Placeholder Terms · Demo Cookie Notice</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

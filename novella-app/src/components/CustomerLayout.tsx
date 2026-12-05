import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Heart, Home, Menu, Search, ShoppingBag, Store, User, X } from 'lucide-react';
import { useDemoStore } from '../context/DemoStoreContext';
import { formatKes } from '../lib/demoRepository';

export function CustomerLayout() {
  const { state, bagCount, wishlistIds, toast } = useDemoStore();
  const navigate = useNavigate();
  const location = useLocation();
  const hideBottomNav = location.pathname.startsWith('/checkout');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = headerSearch.trim();
    setMobileMenuOpen(false);
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#24221f]">
      {/* Slim Announcement Strip (Single-Retailer Kenyan Storefront Copy — No Marketplace Claims) */}
      <div className="bg-[#f2f0eb] text-[#4f4b45] text-[11px] px-4 py-1.5">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
          <span className="tabular-nums">
            Free shipping on orders over {formatKes(state.settings.freeDeliveryThresholdKes)}
          </span>
          <span className="hidden sm:inline border-l border-[#d9d4ca] pl-5">
            Easy 30-day returns (Demo)
          </span>
          <Link
            to="/track"
            className="sm:border-l sm:border-[#d9d4ca] sm:pl-5 hover:text-[#24221f] hover:underline"
          >
            Track Order
          </Link>
          <Link
            to="/support"
            className="sm:border-l sm:border-[#d9d4ca] sm:pl-5 hover:text-[#24221f] hover:underline"
          >
            Help Center
          </Link>
          <span className="hidden md:inline border-l border-[#d9d4ca] pl-5 text-[#77736d]">
            Local Demo Storefront (Placeholder Data)
          </span>
        </div>
      </div>

      {/* Main Storefront Header & Discovery Row */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#e9e6df]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="min-h-[60px] md:min-h-[72px] py-2.5 md:py-3 flex flex-wrap md:flex-nowrap items-center justify-between gap-2.5 md:gap-8 border-b border-[#e9e6df]">
            {/* Brand Shield Emblem + THECHRISMASSFROST Wordmark */}
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center gap-2.5 text-[20px] font-extrabold tracking-[0.18em] text-[#24221f] whitespace-nowrap shrink-0"
            >
              <span
                className="w-6 h-6 bg-[#24221f] text-white text-xs font-bold grid place-items-center tracking-normal"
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
              className="order-3 md:order-2 w-full md:flex-1 max-w-[600px] h-11 flex border border-[#d9d6d0] rounded-[5px] overflow-hidden bg-white focus-within:border-[#24221f]"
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
                className="w-12 bg-[#24221f] text-white flex items-center justify-center hover:bg-[#3a3631] transition-colors cursor-pointer shrink-0"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>

            {/* Right Utility Links: Account, Wishlist, Cart (Desktop) + Mobile Menu */}
            <div className="order-2 md:order-3 flex items-center gap-4 sm:gap-6 shrink-0">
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
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle category menu"
                aria-expanded={mobileMenuOpen}
                className="md:hidden w-11 h-11 flex items-center justify-center border border-[#d9d6d0] rounded-[5px] text-[#24221f] cursor-pointer"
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
              className="font-bold mr-2 hover:text-[#b18b58] transition-colors whitespace-nowrap shrink-0"
            >
              ☰ &nbsp; Categories
            </NavLink>
            <Link to="/shop?view=new" className="hover:text-[#b18b58] transition-colors shrink-0">
              New Arrivals
            </Link>
            <Link to="/shop?view=deals" className="hover:text-[#b18b58] transition-colors shrink-0">
              Top Deals <sup className="text-[#b94b42] font-semibold">Hot</sup>
            </Link>
            <Link
              to="/shop?view=bestsellers"
              className="hover:text-[#b18b58] transition-colors shrink-0"
            >
              Best Sellers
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

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setMobileMenuOpen(false);
          }}
        >
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[min(300px,85vw)] bg-white h-full shadow-2xl flex flex-col overflow-y-auto">
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#e9e6df]">
              <span className="text-sm font-extrabold tracking-[0.16em] text-[#24221f]">THECHRISMASSFROST</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="w-11 h-11 flex items-center justify-center rounded-[6px] text-[#24221f] hover:bg-[#f5f2eb] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="p-4 space-y-5 flex-1">
              <div className="space-y-1">
                <p className="px-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#9b7752] mb-1.5">
                  Shop by Category
                </p>
                {[
                  { to: '/shop', label: 'All Categories' },
                  { to: '/shop?view=new', label: 'New Arrivals' },
                  { to: '/shop?view=deals', label: 'Top Deals' },
                  { to: '/shop?view=bestsellers', label: 'Best Sellers' },
                  { to: '/shop?category=Electronics', label: 'Electronics' },
                  { to: '/shop?category=Fashion', label: 'Fashion' },
                  { to: '/shop?category=Home%20%26%20Living', label: 'Home & Living' },
                  { to: '/shop?category=Beauty', label: 'Beauty' },
                  { to: '/shop?category=Baby%20%26%20Kids', label: 'Baby & Kids' },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center min-h-[44px] px-3 rounded-[6px] text-sm font-medium text-[#24221f] hover:bg-[#f5f2eb] transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              <div className="space-y-1 pt-4 border-t border-[#e9e6df]">
                <p className="px-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#77736d] mb-1.5">
                  Customer Care
                </p>
                {[
                  { to: '/track', label: 'Track Order' },
                  { to: '/support', label: 'Help Center' },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center min-h-[44px] px-3 rounded-[6px] text-sm font-medium text-[#4f4b45] hover:bg-[#f5f2eb] transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </nav>
          </aside>
        </div>
      )}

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

            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold text-white mb-2.5">Shop</h4>
              <Link to="/shop" className="block text-[11px] text-[#c8c4bd] hover:text-white">
                All Categories
              </Link>
              <Link
                to="/shop?view=deals"
                className="block text-[11px] text-[#c8c4bd] hover:text-white"
              >
                Top Deals
              </Link>
              <Link
                to="/shop?view=new"
                className="block text-[11px] text-[#c8c4bd] hover:text-white"
              >
                New Arrivals
              </Link>
              <Link
                to="/shop?view=bestsellers"
                className="block text-[11px] text-[#c8c4bd] hover:text-white"
              >
                Best Sellers
              </Link>
              <Link to="/wishlist" className="block text-[11px] text-[#c8c4bd] hover:text-white">
                Wishlist
              </Link>
            </div>

            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold text-white mb-2.5">Customer Service</h4>
              <Link to="/support" className="block text-[11px] text-[#c8c4bd] hover:text-white">
                Help Center
              </Link>
              <Link to="/track" className="block text-[11px] text-[#c8c4bd] hover:text-white">
                Track Order
              </Link>
              <Link to="/track" className="block text-[11px] text-[#c8c4bd] hover:text-white">
                Returns &amp; Refunds
              </Link>
              <Link to="/cart" className="block text-[11px] text-[#c8c4bd] hover:text-white">
                Shipping Info
              </Link>
              <Link to="/account" className="block text-[11px] text-[#c8c4bd] hover:text-white">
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

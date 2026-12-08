import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  Bell,
  Boxes,
  CreditCard,
  LayoutDashboard,
  Mail,
  Megaphone,
  Menu,
  MessageSquare,
  Package,
  RotateCcw,
  Search,
  Settings,
  ShoppingBag,
  Snowflake,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { useDemoStore } from '../context/DemoStoreContext';
import { computeDemoAnalytics, formatKes } from '../lib/demoRepository';

interface StaffNavItem {
  to: string;
  label: string;
  title: string;
  group?: string;
  badge?: number;
  icon: typeof LayoutDashboard;
}

export function StaffLayout() {
  const { state, resetAllDemoData, refreshStaffState, toast } = useDemoStore();

  useEffect(() => {
    void refreshStaffState();
  }, []);
  const analytics = computeDemoAnalytics(state);
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchWrapRef = useRef<HTMLDivElement>(null);

  const navItems: StaffNavItem[] = [
    { to: '/staff/overview', label: 'Dashboard', title: 'Dashboard', group: 'MENU', icon: LayoutDashboard },
    {
      to: '/staff/orders',
      label: 'Orders',
      title: 'Orders & Verification',
      badge: analytics.pendingFulfillmentCount,
      icon: ShoppingBag,
    },
    {
      to: '/staff/service',
      label: 'Returns & Support',
      title: 'Returns & Customer Support',
      badge: analytics.openReturnsCount + analytics.openTicketsCount,
      icon: MessageSquare,
    },
    {
      to: '/staff/products',
      label: 'Products',
      title: 'Products Catalog',
      group: 'CATALOGUE',
      badge: state.products.length,
      icon: Package,
    },
    { to: '/staff/inventory', label: 'Inventory', title: 'Inventory & Stock Control', icon: Boxes },
    {
      to: '/staff/customers',
      label: 'Customers',
      title: 'Customer Directory',
      group: 'GROWTH',
      icon: Users,
    },
    { to: '/staff/marketing', label: 'Promotions', title: 'Coupons & Campaigns', icon: Megaphone },
    { to: '/staff/reports', label: 'Reports', title: 'Sales Reports', icon: BarChart3 },
    { to: '/staff/payments', label: 'Payments', title: 'Payments Ledger', group: 'GENERAL', icon: CreditCard },
    { to: '/staff/delivery', label: 'Delivery Zones', title: 'Delivery Zones', icon: Truck },
    { to: '/staff/settings', label: 'Settings', title: 'Store Settings', icon: Settings },
  ];

  const searchResults = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    if (!term) return [];
    const orders = state.orders
      .filter((o) => `${o.id} ${o.customerName} ${o.customerEmail}`.toLowerCase().includes(term))
      .slice(0, 4)
      .map((o) => ({
        kind: 'Orders',
        id: o.id,
        primary: o.id,
        secondary: o.customerName,
        meta: o.status,
        to: `/staff/orders/${encodeURIComponent(o.id)}`,
      }));
    const products = state.products
      .filter((p) => `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(term))
      .slice(0, 4)
      .map((p) => ({
        kind: 'Products',
        id: p.id,
        primary: p.name,
        secondary: p.brand,
        meta: p.category,
        to: '/staff/products',
      }));
    const customers = analytics.customerDirectory
      .filter((c) => `${c.name} ${c.email} ${c.phone ?? ''}`.toLowerCase().includes(term))
      .slice(0, 3)
      .map((c) => ({
        kind: 'Customers',
        id: c.email,
        primary: c.name,
        secondary: c.email,
        meta: '',
        to: '/staff/customers',
      }));
    return [...orders, ...products, ...customers];
  }, [searchQuery, state.orders, state.products, analytics.customerDirectory]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleResetClick = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    resetAllDemoData();
    setConfirmReset(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#f8f9fa] border-r border-[#e7ece9] px-3.5 py-5 text-[#111815]">
      <div className="flex items-center justify-between px-2 pb-4">
        <Link
          to="/staff/overview"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-2.5 group"
        >
          <span
            className="w-8 h-8 rounded-[11px] bg-gradient-to-br from-[#0d3b26] to-[#228458] text-white grid place-items-center shrink-0 shadow-[0_4px_12px_rgba(20,83,56,0.25)] transition-transform duration-300 group-hover:rotate-12 group-hover:scale-105"
            aria-hidden="true"
          >
            <Snowflake className="w-4 h-4" />
          </span>
          <span className="leading-tight">
            <span className="block text-[15px] font-bold tracking-[-0.025em] text-[#111815]">
              TheChrismassFrost
            </span>
            <span className="block text-[11px] font-medium text-[#5d6b64]">Store Admin</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close staff navigation"
          className="lg:hidden p-1.5 text-[#5d6b64] hover:text-[#111815] rounded-lg cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Admin sections" className="flex-1 overflow-y-auto space-y-0.5 pr-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.to}>
              {item.group && (
                <div className="mt-3.5 mb-1 px-3 text-[10px] font-bold tracking-[0.1em] uppercase text-[#5d6b64]">
                  {item.group}
                </div>
              )}
              <NavLink
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `relative flex items-center justify-between gap-2.5 min-h-[40px] px-3 py-2 rounded-[12px] text-[13.5px] transition-all ${
                    isActive
                      ? 'bg-white text-[#111815] font-bold shadow-[0_1px_2px_rgba(13,32,22,0.04)]'
                      : 'text-[#5d6b64] font-medium hover:bg-[#edf2ef] hover:text-[#111815] hover:translate-x-0.5'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        className="absolute -left-3.5 top-1.5 bottom-1.5 w-1 rounded-r bg-[#145338]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-[18px] h-[18px] shrink-0 ${
                          isActive ? 'text-[#145338]' : 'text-[#6b7a73]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="px-2 py-0.5 text-[11px] font-bold bg-[#0d3b26] text-white rounded-full tabular-nums">
                        {item.badge > 99 ? '99+' : item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            </div>
          );
        })}
      </nav>

      {/* Dark Emerald Workspace Card */}
      <div
        className="mt-4 p-4 rounded-[16px] text-white space-y-2.5"
        style={{
          background:
            'radial-gradient(120% 90% at 90% 10%, rgba(59, 166, 115, 0.35), transparent 60%), radial-gradient(90% 90% at 10% 100%, rgba(34, 132, 88, 0.4), transparent 60%), linear-gradient(155deg, #062116 0%, #0d3b26 100%)',
        }}
      >
        <div>
          <p className="text-[13.5px] font-bold leading-tight">Local Demo Workspace</p>
          <p className="text-[11px] text-white/75 mt-1 leading-snug">
            Data is saved in this browser. Switch to storefront or reset anytime.
          </p>
        </div>
        <Link
          to="/"
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#1a6b48] hover:bg-[#228458] text-white rounded-full transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>View Storefront</span>
        </Link>

        {confirmReset ? (
          <div className="p-2 bg-white/10 rounded-[10px] space-y-2">
            <p className="text-[11px] text-white">Restore seeded demo data?</p>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={handleResetClick}
                className="flex-1 py-1.5 text-[11px] font-semibold bg-[#a62b22] text-white rounded-full cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 py-1.5 text-[11px] font-semibold bg-white/15 text-white rounded-full cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleResetClick}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[11.5px] font-medium border border-white/20 rounded-full text-white/85 hover:bg-white/10 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>Reset Demo Data</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="admin-theme min-h-screen flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[256px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#091911]/45 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-[260px] max-w-[85vw] h-full z-10 shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-[#f4f6f5]/88 backdrop-blur-md border-b border-[#e7ece9] px-4 sm:px-7 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open staff menu"
              className="lg:hidden w-10 h-10 rounded-full border border-[#e7ece9] bg-white text-[#34403a] grid place-items-center cursor-pointer"
            >
              <Menu className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>

            {/* Global Quick Search (Cmd/Ctrl+K) */}
            <div ref={searchWrapRef} className="relative w-full max-w-[380px]">
              <Search
                className="w-4 h-4 text-[#5d6b64] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                  setActiveIdx(-1);
                }}
                onKeyDown={(e) => {
                  if (!searchOpen || !searchResults.length) return;
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActiveIdx((i) => (i + 1) % searchResults.length);
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActiveIdx((i) => (i - 1 + searchResults.length) % searchResults.length);
                  } else if (e.key === 'Enter' && activeIdx >= 0) {
                    e.preventDefault();
                    const hit = searchResults[activeIdx];
                    if (hit) {
                      navigate(hit.to);
                      setSearchOpen(false);
                      setSearchQuery('');
                    }
                  }
                }}
                placeholder="Search orders, products, customers..."
                aria-label="Quick search across workspace"
                className="w-full min-h-[40px] pl-10 pr-14 py-2 rounded-full border border-[#e7ece9] bg-white text-[13.5px] shadow-[0_1px_2px_rgba(13,32,22,0.04)] focus:outline-none focus:border-[#1a6b48] focus:ring-3 focus:ring-[#1a6b48]/15"
              />
              <span
                className="hidden sm:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-[#5d6b64] bg-[#f4f6f5] border border-[#e7ece9] rounded-md px-1.5 py-0.5 pointer-events-none"
                aria-hidden="true"
              >
                ⌘K
              </span>

              {searchOpen && searchQuery.trim() && (
                <div
                  role="listbox"
                  aria-label="Search results"
                  className="absolute top-[calc(100%+8px)] left-0 right-0 bg-white border border-[#e7ece9] rounded-[16px] shadow-[0_24px_60px_rgba(10,26,18,0.18)] p-2 z-50 max-h-[380px] overflow-y-auto"
                >
                  {searchResults.length > 0 ? (
                    searchResults.map((item, idx) => (
                      <button
                        key={`${item.kind}-${item.id}`}
                        type="button"
                        role="option"
                        aria-selected={idx === activeIdx}
                        onClick={() => {
                          navigate(item.to);
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-[10px] text-left text-[13px] cursor-pointer transition-colors ${
                          idx === activeIdx ? 'bg-[#f1f9f4]' : 'hover:bg-[#f1f9f4]'
                        }`}
                      >
                        <span className="truncate">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#5d6b64] mr-2">
                            {item.kind}
                          </span>
                          <strong className="text-[#111815]">{item.primary}</strong>
                          <span className="text-[#5d6b64]"> · {item.secondary}</span>
                        </span>
                        {item.meta && (
                          <span className="text-[11.5px] font-semibold text-[#145338] shrink-0">
                            {item.meta}
                          </span>
                        )}
                      </button>
                    ))
                  ) : (
                    <div className="px-3 py-3 text-[13px] text-[#5d6b64]">
                      No matching orders, products, or customers.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/staff/service"
              aria-label="Support & Returns inbox"
              title="Support & Returns inbox"
              className="relative w-10 h-10 rounded-full border border-[#e7ece9] bg-white text-[#34403a] grid place-items-center hover:bg-[#f8faf9] hover:border-[#d2dbd6] transition-all"
            >
              <Mail className="w-[18px] h-[18px]" aria-hidden="true" />
              {analytics.openReturnsCount + analytics.openTicketsCount > 0 && (
                <span className="adm-dot-pulse absolute top-2 right-2 w-2 h-2 rounded-full bg-[#228458] border-2 border-white" />
              )}
            </Link>

            <Link
              to="/staff/orders"
              aria-label="Pending fulfilment orders"
              title="Pending fulfilment orders"
              className="relative w-10 h-10 rounded-full border border-[#e7ece9] bg-white text-[#34403a] grid place-items-center hover:bg-[#f8faf9] hover:border-[#d2dbd6] transition-all"
            >
              <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
              {analytics.pendingFulfillmentCount > 0 && (
                <span className="adm-dot-pulse absolute top-2 right-2 w-2 h-2 rounded-full bg-[#228458] border-2 border-white" />
              )}
            </Link>

            <Link
              to="/staff/settings"
              className="flex items-center gap-2.5 p-1 sm:pr-3 rounded-full bg-white border border-[#e7ece9] hover:border-[#d2dbd6] transition-all"
            >
              <span
                className="w-8 h-8 rounded-full bg-gradient-to-br from-[#145338] to-[#3ba673] text-white text-xs font-bold grid place-items-center shrink-0"
                aria-hidden="true"
              >
                TF
              </span>
              <span className="hidden md:block leading-tight">
                <strong className="block text-[13px] text-[#111815]">Store Admin</strong>
                <span className="block text-[11px] text-[#5d6b64]">Local Workspace</span>
              </span>
            </Link>
          </div>
        </header>

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 text-[13px] font-medium rounded-[12px] shadow-xl text-white ${
              toast.error ? 'bg-[#a62b22]' : 'bg-[#062116]'
            }`}
          >
            {toast.message}
          </div>
        )}

        <main key={location.pathname} className="adm-page-enter flex-1 p-4 sm:p-7 max-w-[1420px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

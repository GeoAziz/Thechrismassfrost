import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  Boxes,
  CreditCard,
  LayoutDashboard,
  Megaphone,
  Menu,
  MessageSquare,
  Package,
  RotateCcw,
  Settings,
  ShoppingBag,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { useDemoStore } from '../context/DemoStoreContext';
import { computeDemoAnalytics } from '../lib/demoRepository';

interface StaffNavItem {
  to: string;
  label: string;
  title: string;
  badge?: number;
  icon: typeof LayoutDashboard;
}

export function StaffLayout() {
  const { state, resetAllDemoData, toast } = useDemoStore();
  const analytics = computeDemoAnalytics(state);
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const navItems: StaffNavItem[] = [
    { to: '/staff/overview', label: 'Overview', title: 'Store Overview', icon: LayoutDashboard },
    {
      to: '/staff/products',
      label: 'Products',
      title: 'Products Catalog',
      badge: state.products.length,
      icon: Package,
    },
    { to: '/staff/inventory', label: 'Inventory', title: 'Inventory & Stock Control', icon: Boxes },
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
      to: '/staff/customers',
      label: 'Customers',
      title: 'Customer Directory',
      icon: Users,
    },
    { to: '/staff/payments', label: 'Payments', title: 'Payments Ledger (Demo)', icon: CreditCard },
    {
      to: '/staff/marketing',
      label: 'Promotions',
      title: 'Coupons & Campaigns',
      icon: Megaphone,
    },
    { to: '/staff/delivery', label: 'Delivery Zones', title: 'Delivery Zones', icon: Truck },
    { to: '/staff/reports', label: 'Reports', title: 'Sales Reports (Demo)', icon: BarChart3 },
    { to: '/staff/settings', label: 'Settings', title: 'Store Settings', icon: Settings },
  ];

  const activeNav = navItems.find((item) => location.pathname.startsWith(item.to)) ?? navItems[0];

  const handleResetClick = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    resetAllDemoData();
    setConfirmReset(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#22211f] text-[#ccc6bc]">
      <div className="p-5 border-b border-white/10 flex items-center justify-between">
        <Link
          to="/staff/overview"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-2.5 text-white font-extrabold tracking-[0.16em] text-sm"
        >
          <span
            className="w-6 h-6 bg-[#b18b58] text-white text-xs font-bold grid place-items-center tracking-normal shrink-0"
            style={{ clipPath: 'polygon(0 0, 100% 0, 100% 70%, 50% 100%, 0 70%)' }}
            aria-hidden="true"
          >
            T
          </span>
          <span>
            THECHRISMASSFROST
            <span className="block text-[9px] font-medium tracking-[0.06em] text-[#9a948c] font-normal">
              Staff Desk (Demo)
            </span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close staff navigation"
          className="lg:hidden p-1.5 text-[#9a948c] hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Staff workspaces" className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-[7px] text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'bg-white/12 text-white font-semibold'
                    : 'text-[#c2bbb0] hover:bg-white/6 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-bold bg-white/12 text-[#f0ede6] rounded tabular-nums">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3.5 border-t border-white/10 space-y-2">
        <Link
          to="/"
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white/10 text-white rounded-[6px] hover:bg-white/20 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>View Storefront</span>
        </Link>

        {confirmReset ? (
          <div className="p-2.5 bg-white/10 rounded-[6px] space-y-2">
            <p className="text-[11px] text-white">Restore seeded demo catalog &amp; orders?</p>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={handleResetClick}
                className="flex-1 py-1.5 text-[11px] font-semibold bg-[#b94b42] text-white rounded cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 py-1.5 text-[11px] font-semibold bg-white/10 text-white rounded cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleResetClick}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium border border-white/15 rounded-[6px] text-[#dedad2] hover:bg-white/10 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Demo Data</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f6f4ef] text-[#24221f]">
      {/* Desktop Dark Sidebar */}
      <aside className="hidden lg:block w-[235px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-[250px] max-w-[85vw] h-full z-10">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-[58px] bg-white border-b border-[#e9e6df] px-4 sm:px-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open staff menu"
              className="lg:hidden p-1.5 text-[#24221f] hover:bg-[#f5f2eb] rounded cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <h1 className="text-base sm:text-lg font-bold tracking-[-0.02em] text-[#24221f] truncate">
              {activeNav.title}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-[#77736d]">
              Staff Portal Demo · Local Data Only
            </span>
            <Link
              to="/"
              className="lg:hidden px-2.5 py-1 text-xs font-semibold border border-[#dedad2] rounded-[5px] text-[#24221f]"
            >
              Storefront
            </Link>
          </div>
        </header>

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className={`fixed top-5 right-5 z-50 px-4 py-2.5 text-xs font-semibold rounded-[7px] shadow-xl text-white ${
              toast.error ? 'bg-[#b94b42]' : 'bg-[#24221f]'
            }`}
          >
            {toast.message}
          </div>
        )}

        <main className="flex-1 p-4 sm:p-7 max-w-[1400px] w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

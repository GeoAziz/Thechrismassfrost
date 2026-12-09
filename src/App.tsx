import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CustomerLayout } from './components/CustomerLayout';
import { DemoStoreProvider } from './context/DemoStoreContext';
import { AccountPage } from './pages/AccountPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { HomePage } from './pages/HomePage';
import { ChristmasPage, CollectionsPage, GiftsPage, OffersPage } from './pages/EditorialPages';
import { ProductPage } from './pages/ProductPage';
import { ShopPage } from './pages/ShopPage';
import { SupportPage } from './pages/SupportPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { WishlistPage } from './pages/WishlistPage';
import { StaffLoginPage } from './pages/StaffLoginPage';
import { getStaffToken } from './services/apiClient';

const StaffLayout = lazy(() =>
  import('./components/StaffLayout').then((m) => ({ default: m.StaffLayout })),
);
const StaffCustomersPage = lazy(() =>
  import('./pages/StaffAdminPages').then((m) => ({ default: m.StaffCustomersPage })),
);
const StaffDeliveryPage = lazy(() =>
  import('./pages/StaffAdminPages').then((m) => ({ default: m.StaffDeliveryPage })),
);
const StaffMarketingPage = lazy(() =>
  import('./pages/StaffAdminPages').then((m) => ({ default: m.StaffMarketingPage })),
);
const StaffPaymentsPage = lazy(() =>
  import('./pages/StaffAdminPages').then((m) => ({ default: m.StaffPaymentsPage })),
);
const StaffReportsPage = lazy(() =>
  import('./pages/StaffAdminPages').then((m) => ({ default: m.StaffReportsPage })),
);
const StaffSettingsPage = lazy(() =>
  import('./pages/StaffAdminPages').then((m) => ({ default: m.StaffSettingsPage })),
);
const StaffInventoryPage = lazy(() =>
  import('./pages/StaffSubPages').then((m) => ({ default: m.StaffInventoryPage })),
);
const StaffOrdersPage = lazy(() =>
  import('./pages/StaffSubPages').then((m) => ({ default: m.StaffOrdersPage })),
);
const StaffOverviewPage = lazy(() =>
  import('./pages/StaffSubPages').then((m) => ({ default: m.StaffOverviewPage })),
);
const StaffProductsPage = lazy(() =>
  import('./pages/StaffSubPages').then((m) => ({ default: m.StaffProductsPage })),
);
const StaffServicePage = lazy(() =>
  import('./pages/StaffSubPages').then((m) => ({ default: m.StaffServicePage })),
);

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'auto' });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname, hash]);
  return null;
}

function NotFoundPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
      <h1 className="text-3xl font-bold text-[#24221f]">Page not found</h1>
      <p className="text-sm text-[#77736d]">
        The route you visited does not exist in the TheChrismassFrost storefront demo.
      </p>
      <Link
        to="/shop"
        className="inline-block px-5 py-2.5 bg-[#24221f] text-white text-sm font-semibold rounded-[6px]"
      >
        Browse Catalog
      </Link>
    </div>
  );
}

function StaffAuthGuard({ children }: { children: React.ReactNode }) {
  if (!getStaffToken()) {
    return <Navigate to="/staff/login" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <DemoStoreProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Customer Storefront Routes */}
          <Route element={<CustomerLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/gifts" element={<GiftsPage />} />
            <Route path="/collections" element={<CollectionsPage />} />
            <Route path="/collections/:slug" element={<CollectionsPage />} />
            <Route path="/christmas" element={<ChristmasPage />} />
            <Route path="/offers" element={<OffersPage />} />
            <Route path="/product/:slug" element={<ProductPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/track" element={<TrackOrderPage />} />
            <Route path="/track/:orderNumber" element={<TrackOrderPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Separate Staff Portal Routes (Auth-Guarded) */}
          <Route path="/staff/login" element={<StaffLoginPage />} />
          <Route
            path="/staff"
            element={
              <StaffAuthGuard>
                <Suspense
                  fallback={
                    <div className="min-h-screen grid place-items-center text-sm text-[#77736d]">
                      Loading staff portal…
                    </div>
                  }
                >
                  <StaffLayout />
                </Suspense>
              </StaffAuthGuard>
            }
          >
            <Route index element={<Navigate to="/staff/overview" replace />} />
            <Route path="overview" element={<StaffOverviewPage />} />
            <Route path="products" element={<StaffProductsPage />} />
            <Route path="inventory" element={<StaffInventoryPage />} />
            <Route path="orders" element={<StaffOrdersPage />} />
            <Route path="service" element={<StaffServicePage />} />
            <Route path="customers" element={<StaffCustomersPage />} />
            <Route path="payments" element={<StaffPaymentsPage />} />
            <Route path="marketing" element={<StaffMarketingPage />} />
            <Route path="delivery" element={<StaffDeliveryPage />} />
            <Route path="reports" element={<StaffReportsPage />} />
            <Route path="settings" element={<StaffSettingsPage />} />
            <Route path="*" element={<Navigate to="/staff/overview" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </DemoStoreProvider>
  );
}

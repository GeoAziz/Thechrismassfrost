import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { apiRequest, getStaffToken, setCustomerToken } from '../services/apiClient';
import {
  addDemoReview,
  addOrUpdateCustomerAddress,
  addToCart,
  adjustVariantStockByStaff,
  advanceOrderStatusByStaff,
  cancelDemoOrder,
  createReturnRequest,
  createSupportTicket,
  deleteCustomerAddress,
  getActiveCustomer,
  getActiveWishlistIds,
  placeDemoOrder,
  replyToTicketByStaff,
  subscribeNewsletterEmail,
  toggleWishlist,
  updateCartQuantity,
  updateReturnStatusByStaff,
  updateStoreSettingsByStaff,
  upsertCampaignByStaff,
  upsertCouponByStaff,
  upsertDeliveryZoneByStaff,
  upsertProductByStaff,
  verifyOrderPaymentByStaff,
  type PlaceOrderInput,
} from '../lib/demoRepository';
import type {
  Campaign,
  Coupon,
  DeliveryAddress,
  DeliveryZone,
  DemoCustomerAccount,
  DemoStoreState,
  Order,
  OrderStatus,
  Product,
  ReturnStatus,
  StoreSettings,
  SupportTicket,
  TicketStatus,
} from '../types/store';

interface ToastState {
  message: string;
  error?: boolean;
}

interface DemoStoreContextValue {
  state: DemoStoreState;
  isBootstrapping: boolean;
  activeCustomer: DemoCustomerAccount | null;
  wishlistIds: string[];
  bagCount: number;
  toast: ToastState | null;
  showToast: (msg: string, error?: boolean) => void;
  addItemToBag: (productId: string, variantId: string, qty?: number) => boolean;
  updateBagQty: (productId: string, variantId: string, qty: number) => void;
  applyCoupon: (code: string | null) => void;
  setDeliveryZone: (zoneId: string) => void;
  toggleSavedProduct: (productId: string) => void;
  subscribeNewsletter: (email: string) => void;
  submitOrder: (input: PlaceOrderInput) => Promise<{ ok: true; order: Order } | { ok: false; error: string }>;
  cancelOrder: (orderId: string, reason: string, actor?: 'customer' | 'staff') => string | null;
  submitReturn: (input: {
    orderId: string;
    itemSummary: string;
    reason: string;
    conditionNote: string;
    refundPreference: 'mpesa_manual_refund' | 'store_credit_demo';
  }) => string | null;
  submitReview: (
    productId: string,
    review: { authorName: string; rating: number; title: string; comment: string },
  ) => void;
  signIn: (email: string, password: string) => Promise<string | null>;
  registerAccount: (input: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<string | null>;
  signOut: () => void;
  saveAddress: (customerId: string, addr: Omit<DeliveryAddress, 'id'> & { id?: string }) => void;
  removeAddress: (customerId: string, addressId: string) => void;
  submitTicket: (input: {
    customerName: string;
    customerEmail: string;
    orderNumber?: string;
    topic: SupportTicket['topic'];
    subject: string;
    message: string;
  }) => void;
  // Staff actions
  verifyPayment: (
    orderId: string,
    outcome: 'paid' | 'verification_failed',
    staffNote: string,
  ) => void;
  advanceOrder: (orderId: string, nextStatus: OrderStatus, courierNote?: string) => void;
  adjustStock: (productId: string, variantId: string, nextStock: number) => void;
  upsertProduct: (product: Product) => void;
  updateReturn: (returnId: string, status: ReturnStatus, staffNote: string) => void;
  replyTicket: (ticketId: string, replyBody: string, nextStatus: TicketStatus) => void;
  upsertCoupon: (coupon: Coupon) => void;
  upsertCampaign: (campaign: Campaign) => void;
  upsertDeliveryZone: (zone: DeliveryZone) => void;
  updateSettings: (settings: StoreSettings) => void;
  resetAllDemoData: () => void;
  refreshStaffState: () => Promise<void>;
}

const DemoStoreContext = createContext<DemoStoreContextValue | null>(null);

const CART_STORAGE_KEY = 'cf_store_cart_v1';

const DEFAULT_LIVE_SETTINGS: StoreSettings = {
  storeName: 'TheChrismassFrost',
  country: 'Kenya',
  currency: 'KES',
  freeDeliveryThresholdKes: 5000,
  placeholderPaybill: '522533',
  placeholderAccountName: 'THECHRISMASSFROST',
  placeholderSupportEmail: 'support@thechrismassfrost.co.ke',
  placeholderSupportPhone: '+254 700 000 000',
  placeholderAddress: '14 Studio Lane, Kilimani, Nairobi',
};

function createEmptyLiveState(): DemoStoreState {
  let persisted: Partial<Pick<DemoStoreState, 'cart' | 'appliedCouponCode' | 'selectedDeliveryZoneId' | 'guestWishlistIds'>> = {};
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        persisted = JSON.parse(raw);
      }
    } catch {
      persisted = {};
    }
  }
  return {
    products: [],
    campaigns: [],
    coupons: [],
    deliveryZones: [],
    accounts: [],
    activeCustomerId: null,
    guestWishlistIds: Array.isArray(persisted.guestWishlistIds) ? persisted.guestWishlistIds : [],
    cart: Array.isArray(persisted.cart) ? persisted.cart : [],
    appliedCouponCode: typeof persisted.appliedCouponCode === 'string' ? persisted.appliedCouponCode : null,
    selectedDeliveryZoneId:
      typeof persisted.selectedDeliveryZoneId === 'string' ? persisted.selectedDeliveryZoneId : 'zone-nairobi-cbd',
    orders: [],
    returns: [],
    tickets: [],
    newsletterSubscriptions: [],
    settings: DEFAULT_LIVE_SETTINGS,
  };
}

function saveLiveCartState(state: DemoStoreState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({
        cart: state.cart,
        appliedCouponCode: state.appliedCouponCode,
        selectedDeliveryZoneId: state.selectedDeliveryZoneId,
        guestWishlistIds: state.guestWishlistIds,
      }),
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoStoreState>(() => createEmptyLiveState());
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    saveLiveCartState(state);
  }, [state]);

  const hydrateBootstrap = async () => {
    const boot = await apiRequest<{
      products: Product[];
      campaigns: Campaign[];
      deliveryZones: DeliveryZone[];
      settings: StoreSettings;
      customer: DemoCustomerAccount | null;
      orders: Order[];
    }>('/api/bootstrap');
    if (boot.ok) {
      setState((prev) => ({
        ...prev,
        products: boot.data.products,
        campaigns: boot.data.campaigns,
        deliveryZones: boot.data.deliveryZones,
        settings: boot.data.settings ?? prev.settings,
        activeCustomerId: boot.data.customer ? boot.data.customer.id : null,
        accounts: boot.data.customer ? [boot.data.customer] : [],
        orders: boot.data.orders,
      }));
    }
    return boot;
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await hydrateBootstrap();
      if (getStaffToken()) {
        const staffRes = await apiRequest<Partial<DemoStoreState>>('/api/staff/state', {
          tokenType: 'staff',
        });
        if (!cancelled && staffRes.ok) {
          setState((prev) => ({
            ...prev,
            ...staffRes.data,
          }));
        }
      }
      if (!cancelled) {
        setIsBootstrapping(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string, error = false) => setToast({ message, error });

  const value: DemoStoreContextValue = {
    state,
    isBootstrapping,
    activeCustomer: getActiveCustomer(state),
    wishlistIds: getActiveWishlistIds(state),
    bagCount: state.cart.reduce((sum, item) => sum + item.quantity, 0),
    toast,
    showToast,
    addItemToBag: (productId, variantId, qty = 1) => {
      const res = addToCart(state, productId, variantId, qty);
      if (res.error) {
        showToast(res.error, true);
        return false;
      }
      const product = state.products.find((p) => p.id === productId);
      setState(res.state);
      showToast(product ? `${product.name} added to your cart` : 'Added to your cart');
      return true;
    },
    updateBagQty: (productId, variantId, qty) => {
      setState((prev) => updateCartQuantity(prev, productId, variantId, qty));
    },
    applyCoupon: (code) => {
      setState((prev) => ({ ...prev, appliedCouponCode: code }));
      if (code) showToast(`Coupon ${code} applied`);
    },
    setDeliveryZone: (zoneId) => {
      setState((prev) => ({ ...prev, selectedDeliveryZoneId: zoneId }));
    },
    toggleSavedProduct: (productId) => {
      const wasSaved = getActiveWishlistIds(state).includes(productId);
      setState((prev) => toggleWishlist(prev, productId));
      void apiRequest('/api/account/wishlist', {
        method: 'POST',
        body: JSON.stringify({ productId }),
      });
      showToast(wasSaved ? 'Removed from wishlist' : 'Added to wishlist');
    },
    subscribeNewsletter: (email) => {
      const res = subscribeNewsletterEmail(state, email);
      if (res.alreadySubscribed) {
        showToast('You are already subscribed');
        return;
      }
      setState(res.state);
      void apiRequest('/api/newsletter', {
        method: 'POST',
        tokenType: 'none',
        body: JSON.stringify({ email }),
      });
      showToast('Thanks for subscribing to TheChrismassFrost!');
    },
    submitOrder: async (input) => {
      const res = placeDemoOrder(state, input);
      if (res.error || !res.order) {
        return { ok: false, error: res.error ?? 'Unable to place order.' };
      }
      const apiRes = await apiRequest<{ order?: Order }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          ...input,
          items: state.cart,
          couponCode: state.appliedCouponCode,
        }),
      });
      if (!apiRes.ok) {
        showToast(apiRes.error, true);
        return { ok: false, error: apiRes.error };
      }
      const finalOrder = apiRes.data.order ?? res.order;
      setState({
        ...res.state,
        orders: [finalOrder, ...res.state.orders.filter((o) => o.id !== res.order!.id && o.id !== finalOrder.id)],
      });
      return { ok: true, order: finalOrder };
    },
    cancelOrder: (orderId, reason, actor = 'customer') => {
      const res = cancelDemoOrder(state, orderId, reason, actor);
      if (res.error) return res.error;
      setState(res.state);
      void apiRequest(`/api/orders/${orderId}/cancel`, {
        method: 'POST',
        tokenType: actor === 'staff' ? 'staff' : 'customer',
        body: JSON.stringify({ reason }),
      });
      showToast(actor === 'staff' ? 'Order cancelled by staff' : 'Order cancelled');
      return null;
    },
    submitReturn: (input) => {
      const res = createReturnRequest(state, input);
      if (res.error) return res.error;
      setState(res.state);
      void apiRequest('/api/returns', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      showToast('Return request submitted');
      return null;
    },
    submitReview: (productId, review) => {
      setState((prev) => addDemoReview(prev, productId, review));
      void apiRequest(`/api/products/${productId}/reviews`, {
        method: 'POST',
        body: JSON.stringify(review),
      });
      showToast('Review saved');
    },
    signIn: async (email, pass) => {
      const res = await apiRequest<{ token: string; customer: DemoCustomerAccount }>('/api/auth/login', {
        method: 'POST',
        tokenType: 'none',
        body: JSON.stringify({ email, password: pass }),
      });
      if (!res.ok) return res.error;
      setCustomerToken(res.data.token);
      await hydrateBootstrap();
      showToast('Welcome back to TheChrismassFrost');
      return null;
    },
    registerAccount: async (input) => {
      const res = await apiRequest<{ token: string; customer: DemoCustomerAccount }>('/api/auth/register', {
        method: 'POST',
        tokenType: 'none',
        body: JSON.stringify(input),
      });
      if (!res.ok) return res.error;
      setCustomerToken(res.data.token);
      await hydrateBootstrap();
      showToast('Account created');
      return null;
    },
    signOut: () => {
      setCustomerToken(null);
      setState((prev) => ({ ...prev, activeCustomerId: null, accounts: [], orders: [] }));
      showToast('Signed out');
    },
    saveAddress: (customerId, addr) => {
      setState((prev) => addOrUpdateCustomerAddress(prev, customerId, addr));
      void apiRequest('/api/account/addresses', {
        method: 'POST',
        body: JSON.stringify(addr),
      });
      showToast('Address saved');
    },
    removeAddress: (customerId, addressId) => {
      setState((prev) => deleteCustomerAddress(prev, customerId, addressId));
      void apiRequest(`/api/account/addresses/${addressId}`, {
        method: 'DELETE',
      });
      showToast('Address removed');
    },
    submitTicket: (input) => {
      setState((prev) => createSupportTicket(prev, input));
      void apiRequest('/api/support/tickets', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      showToast('Support ticket created');
    },
    verifyPayment: (orderId, outcome, staffNote) => {
      setState((prev) => verifyOrderPaymentByStaff(prev, orderId, outcome, staffNote));
      void apiRequest(`/api/staff/orders/${orderId}/verify-payment`, {
        method: 'POST',
        tokenType: 'staff',
        body: JSON.stringify({ outcome, staffNote }),
      });
      showToast(
        outcome === 'paid' ? 'Order payment verified' : 'Payment flagged as unmatched',
        outcome !== 'paid',
      );
    },
    advanceOrder: (orderId, nextStatus, courierNote) => {
      setState((prev) => advanceOrderStatusByStaff(prev, orderId, nextStatus, courierNote));
      void apiRequest(`/api/staff/orders/${orderId}/advance`, {
        method: 'POST',
        tokenType: 'staff',
        body: JSON.stringify({ nextStatus, courierNote }),
      });
      showToast(`Order status updated to ${nextStatus}`);
    },
    adjustStock: (productId, variantId, nextStock) => {
      setState((prev) => adjustVariantStockByStaff(prev, productId, variantId, nextStock));
      void apiRequest('/api/staff/inventory/adjust', {
        method: 'POST',
        tokenType: 'staff',
        body: JSON.stringify({ productId, variantId, nextStock }),
      });
    },
    upsertProduct: (product) => {
      setState((prev) => upsertProductByStaff(prev, product));
      void apiRequest('/api/staff/products', {
        method: 'POST',
        tokenType: 'staff',
        body: JSON.stringify(product),
      });
      showToast('Product saved to demo catalog');
    },
    updateReturn: (returnId, status, staffNote) => {
      setState((prev) => updateReturnStatusByStaff(prev, returnId, status, staffNote));
      void apiRequest(`/api/staff/returns/${returnId}/status`, {
        method: 'POST',
        tokenType: 'staff',
        body: JSON.stringify({ status, staffNote }),
      });
      showToast('Return status updated');
    },
    replyTicket: (ticketId, replyBody, nextStatus) => {
      setState((prev) => replyToTicketByStaff(prev, ticketId, replyBody, nextStatus));
      void apiRequest(`/api/staff/tickets/${ticketId}/reply`, {
        method: 'POST',
        tokenType: 'staff',
        body: JSON.stringify({ replyBody, nextStatus }),
      });
      showToast('Ticket updated');
    },
    upsertCoupon: (coupon) => {
      setState((prev) => upsertCouponByStaff(prev, coupon));
      void apiRequest('/api/staff/coupons', {
        method: 'POST',
        tokenType: 'staff',
        body: JSON.stringify(coupon),
      });
      showToast('Coupon updated');
    },
    upsertCampaign: (campaign) => {
      setState((prev) => upsertCampaignByStaff(prev, campaign));
      void apiRequest('/api/staff/campaigns', {
        method: 'POST',
        tokenType: 'staff',
        body: JSON.stringify(campaign),
      });
      showToast('Campaign updated');
    },
    upsertDeliveryZone: (zone) => {
      setState((prev) => upsertDeliveryZoneByStaff(prev, zone));
      void apiRequest('/api/staff/delivery-zones', {
        method: 'POST',
        tokenType: 'staff',
        body: JSON.stringify(zone),
      });
      showToast('Delivery zone saved');
    },
    updateSettings: (settings) => {
      setState((prev) => updateStoreSettingsByStaff(prev, settings));
      void apiRequest('/api/staff/settings', {
        method: 'POST',
        tokenType: 'staff',
        body: JSON.stringify(settings),
      });
      showToast('Settings saved');
    },
    resetAllDemoData: () => {
      void apiRequest('/api/staff/reset', {
        method: 'POST',
        tokenType: 'staff',
      }).then(() => hydrateBootstrap());
      showToast('Store data refreshed');
    },
    refreshStaffState: async () => {
      if (!getStaffToken()) return;
      const staffRes = await apiRequest<Partial<DemoStoreState>>('/api/staff/state', {
        tokenType: 'staff',
      });
      if (staffRes.ok) {
        setState((prev) => ({
          ...prev,
          ...staffRes.data,
        }));
      }
    },
  };

  return <DemoStoreContext.Provider value={value}>{children}</DemoStoreContext.Provider>;
}

export function useDemoStore() {
  const ctx = useContext(DemoStoreContext);
  if (!ctx) throw new Error('useDemoStore must be used inside DemoStoreProvider');
  return ctx;
}

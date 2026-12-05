import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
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
  loadDemoState,
  placeDemoOrder,
  registerDemoCustomer,
  replyToTicketByStaff,
  resetDemoState,
  saveDemoState,
  signInDemoCustomer,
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
  submitOrder: (input: PlaceOrderInput) => { ok: true; order: Order } | { ok: false; error: string };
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
  signIn: (email: string, password: string) => string | null;
  registerAccount: (input: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => string | null;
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
}

const DemoStoreContext = createContext<DemoStoreContextValue | null>(null);

export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoStoreState>(() => loadDemoState());
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    saveDemoState(state);
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string, error = false) => setToast({ message, error });

  const value: DemoStoreContextValue = {
    state,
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
      showToast(wasSaved ? 'Removed from wishlist' : 'Added to wishlist');
    },
    subscribeNewsletter: (email) => {
      const res = subscribeNewsletterEmail(state, email);
      if (res.alreadySubscribed) {
        showToast('You are already subscribed');
        return;
      }
      setState(res.state);
      showToast('Thanks for subscribing to TheChrismassFrost!');
    },
    submitOrder: (input) => {
      const res = placeDemoOrder(state, input);
      if (res.error || !res.order) {
        return { ok: false, error: res.error ?? 'Unable to place demo order.' };
      }
      setState(res.state);
      return { ok: true, order: res.order };
    },
    cancelOrder: (orderId, reason, actor = 'customer') => {
      const res = cancelDemoOrder(state, orderId, reason, actor);
      if (res.error) return res.error;
      setState(res.state);
      showToast(actor === 'staff' ? 'Order cancelled by staff' : 'Order cancelled');
      return null;
    },
    submitReturn: (input) => {
      const res = createReturnRequest(state, input);
      if (res.error) return res.error;
      setState(res.state);
      showToast('Return request submitted');
      return null;
    },
    submitReview: (productId, review) => {
      setState((prev) => addDemoReview(prev, productId, review));
      showToast('Demo review saved locally');
    },
    signIn: (email, pass) => {
      const res = signInDemoCustomer(state, email, pass);
      if (res.error) return res.error;
      setState(res.state);
      showToast('Welcome back to TheChrismassFrost');
      return null;
    },
    registerAccount: (input) => {
      const res = registerDemoCustomer(state, input);
      if (res.error) return res.error;
      setState(res.state);
      showToast('Created local demo account');
      return null;
    },
    signOut: () => {
      setState((prev) => ({ ...prev, activeCustomerId: null }));
      showToast('Signed out');
    },
    saveAddress: (customerId, addr) => {
      setState((prev) => addOrUpdateCustomerAddress(prev, customerId, addr));
      showToast('Address saved');
    },
    removeAddress: (customerId, addressId) => {
      setState((prev) => deleteCustomerAddress(prev, customerId, addressId));
      showToast('Address removed');
    },
    submitTicket: (input) => {
      setState((prev) => createSupportTicket(prev, input));
      showToast('Demo support ticket created');
    },
    verifyPayment: (orderId, outcome, staffNote) => {
      setState((prev) => verifyOrderPaymentByStaff(prev, orderId, outcome, staffNote));
      showToast(
        outcome === 'paid' ? 'Order payment verified' : 'Payment flagged as unmatched',
        outcome !== 'paid',
      );
    },
    advanceOrder: (orderId, nextStatus, courierNote) => {
      setState((prev) => advanceOrderStatusByStaff(prev, orderId, nextStatus, courierNote));
      showToast(`Order status updated to ${nextStatus}`);
    },
    adjustStock: (productId, variantId, nextStock) => {
      setState((prev) => adjustVariantStockByStaff(prev, productId, variantId, nextStock));
    },
    upsertProduct: (product) => {
      setState((prev) => upsertProductByStaff(prev, product));
      showToast('Product saved to demo catalog');
    },
    updateReturn: (returnId, status, staffNote) => {
      setState((prev) => updateReturnStatusByStaff(prev, returnId, status, staffNote));
      showToast('Return status updated');
    },
    replyTicket: (ticketId, replyBody, nextStatus) => {
      setState((prev) => replyToTicketByStaff(prev, ticketId, replyBody, nextStatus));
      showToast('Ticket updated');
    },
    upsertCoupon: (coupon) => {
      setState((prev) => upsertCouponByStaff(prev, coupon));
      showToast('Coupon updated');
    },
    upsertCampaign: (campaign) => {
      setState((prev) => upsertCampaignByStaff(prev, campaign));
      showToast('Campaign updated');
    },
    upsertDeliveryZone: (zone) => {
      setState((prev) => upsertDeliveryZoneByStaff(prev, zone));
      showToast('Delivery zone saved');
    },
    updateSettings: (settings) => {
      setState((prev) => updateStoreSettingsByStaff(prev, settings));
      showToast('Demo settings saved');
    },
    resetAllDemoData: () => {
      setState(resetDemoState());
      showToast('Demo data reset to seeded sample values');
    },
  };

  return <DemoStoreContext.Provider value={value}>{children}</DemoStoreContext.Provider>;
}

export function useDemoStore() {
  const ctx = useContext(DemoStoreContext);
  if (!ctx) throw new Error('useDemoStore must be used inside DemoStoreProvider');
  return ctx;
}

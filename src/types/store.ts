export type ProductCategory =
  | 'Electronics'
  | 'Fashion'
  | 'Home & Living'
  | 'Beauty'
  | 'Baby & Kids'
  | 'Sports'
  | 'Books'
  | 'Groceries';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Electronics',
  'Fashion',
  'Home & Living',
  'Beauty',
  'Baby & Kids',
  'Sports',
  'Books',
  'Groceries',
];

export interface ProductVariant {
  id: string;
  label: string;
  sku: string;
  priceKes: number;
  compareAtPriceKes?: number;
  stock: number;
}

export interface ProductReview {
  id: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  isPlaceholder: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  brand: string;
  shortDescription: string;
  description: string;
  originNote: string;
  specs: string[];
  imageUrl: string;
  variants: ProductVariant[];
  featured: boolean;
  active: boolean;
  rating: number;
  reviewCount: number;
  createdAt: string;
  reviews: ProductReview[];
}

export interface DeliveryAddress {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  county: string;
  area: string;
  landmark: string;
  isDefault: boolean;
}

export interface DemoCustomerAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  /** Demo-only simulated password (stored locally in demo state only). */
  demoPassword: string;
  addresses: DeliveryAddress[];
  wishlistProductIds: string[];
  createdAt: string;
  isPlaceholder: boolean;
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export type PaymentMethod = 'mpesa_manual' | 'cod' | 'stripe' | 'paypal';

export type PaymentStatus =
  | 'pending_verification'
  | 'awaiting_delivery'
  | 'paid'
  | 'verification_failed'
  | 'refunded';

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'packed'
  | 'dispatched'
  | 'delivered'
  | 'cancelled';

export interface OrderItem {
  productId: string;
  variantId: string;
  productName: string;
  variantLabel: string;
  sku: string;
  unitPriceKes: number;
  quantity: number;
  lineTotalKes: number;
}

export interface OrderTimelineEvent {
  id: string;
  timestamp: string;
  actor: 'customer' | 'staff' | 'demo_system';
  label: string;
  note?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string | null;
  isGuest: boolean;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryZone: string;
  shippingAddress: {
    county: string;
    area: string;
    landmark: string;
    deliveryNotes?: string;
  };
  items: OrderItem[];
  subtotalKes: number;
  discountKes: number;
  couponCode: string | null;
  deliveryFeeKes: number;
  totalKes: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  mpesaSubmittedCode?: string;
  idempotencyKey?: string;
  mpesaVerifiedByStaff?: string;
  status: OrderStatus;
  courierNote?: string;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
  timeline: OrderTimelineEvent[];
  isPlaceholder: boolean;
}

export type ReturnStatus =
  | 'requested'
  | 'approved'
  | 'received'
  | 'refunded'
  | 'rejected';

export interface ReturnRequest {
  id: string;
  orderId: string;
  orderNumber: string;
  customerId: string | null;
  customerEmail: string;
  itemSummary: string;
  reason: string;
  conditionNote: string;
  refundPreference: 'mpesa_manual_refund' | 'store_credit_demo';
  requestedAmountKes: number;
  status: ReturnStatus;
  staffNote?: string;
  createdAt: string;
  updatedAt: string;
  isPlaceholder: boolean;
}

export type TicketStatus = 'open' | 'in_progress' | 'resolved';

export interface TicketMessage {
  id: string;
  sender: 'customer' | 'staff';
  senderName: string;
  body: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  customerId: string | null;
  customerName: string;
  customerEmail: string;
  orderNumber?: string;
  topic: 'Order & Delivery' | 'M-Pesa Verification' | 'Returns & Exchanges' | 'Product Inquiry';
  subject: string;
  status: TicketStatus;
  messages: TicketMessage[];
  createdAt: string;
  updatedAt: string;
  isPlaceholder: boolean;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: 'percent' | 'fixed_kes';
  discountValue: number;
  minOrderKes: number;
  active: boolean;
  usageCount: number;
  expiresAt: string;
}

export interface Campaign {
  id: string;
  title: string;
  bannerText: string;
  targetCategory: ProductCategory | 'All';
  active: boolean;
  startsAt: string;
  endsAt: string;
}

export interface DeliveryZone {
  id: string;
  name: string;
  feeKes: number;
  estimatedDays: string;
  active: boolean;
}

export interface StoreSettings {
  storeName: string;
  country: string;
  currency: 'KES';
  freeDeliveryThresholdKes: number;
  placeholderPaybill: string;
  placeholderAccountName: string;
  placeholderSupportEmail: string;
  placeholderSupportPhone: string;
  placeholderAddress: string;
}

export interface DemoStoreState {
  products: Product[];
  accounts: DemoCustomerAccount[];
  activeCustomerId: string | null;
  guestWishlistIds: string[];
  cart: CartItem[];
  appliedCouponCode: string | null;
  selectedDeliveryZoneId: string;
  deliveryZones: DeliveryZone[];
  orders: Order[];
  returns: ReturnRequest[];
  tickets: SupportTicket[];
  coupons: Coupon[];
  campaigns: Campaign[];
  newsletterSubscriptions: string[];
  settings: StoreSettings;
  processedIdempotencyKeys?: Record<string, string>;
}

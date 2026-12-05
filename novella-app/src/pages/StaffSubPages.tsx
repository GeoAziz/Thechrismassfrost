import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Plus, Search } from 'lucide-react';
import { ProductArtwork } from '../components/ProductArtwork';
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  ReturnStatusBadge,
  TicketStatusBadge,
} from '../components/StatusLabel';
import { useDemoStore } from '../context/DemoStoreContext';
import {
  computeDemoAnalytics,
  formatKes,
  formatShortDate,
} from '../lib/demoRepository';
import {
  PRODUCT_CATEGORIES,
  type OrderStatus,
  type ProductCategory,
  type ReturnStatus,
} from '../types/store';

const ARTWORK_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'svg:earbuds', label: 'SVG · Wireless Earbuds' },
  { value: 'svg:smartwatch', label: 'SVG · Smart Watch' },
  { value: 'svg:speaker', label: 'SVG · Bluetooth Speaker' },
  { value: 'svg:headphones', label: 'SVG · Headphones' },
  { value: 'svg:makeup', label: 'SVG · Beauty Set' },
  { value: 'svg:moisturizer', label: 'SVG · Skincare Jar' },
  { value: 'svg:lamp', label: 'SVG · Table Lamp' },
  { value: 'svg:mug', label: 'SVG · Coffee Maker / Brewer' },
  { value: 'svg:stroller', label: 'SVG · Baby Stroller' },
  { value: 'svg:blocks', label: 'SVG · Baby Play Mat / Toys' },
  { value: 'svg:kids-backpack', label: 'SVG · Kids Backpack' },
  { value: 'svg:sneakers', label: 'SVG · Running Shoes' },
  { value: 'svg:yogamat', label: 'SVG · Yoga Mat' },
  { value: 'svg:sunglasses', label: 'SVG · Sunglasses' },
  { value: 'svg:book', label: 'SVG · Lifestyle Book' },
  { value: 'svg:gourmet', label: 'SVG · Gourmet Coffee' },
  { value: '/src/assets/images/product_nairobi_tote_1796488605155.jpg', label: 'Photo · Tote / Bag' },
  { value: '/src/assets/images/product_ceramic_kettle_1796488547840.jpg', label: 'Photo · Ceramic Homeware' },
  { value: '/src/assets/images/product_sisal_basket_1796488581950.jpg', label: 'Photo · Woven Basket' },
  { value: '/src/assets/images/product_linen_throw_1796488565107.jpg', label: 'Photo · Woven Textile' },
];

export function StaffOverviewPage() {
  const { state } = useDemoStore();
  const analytics = useMemo(() => computeDemoAnalytics(state), [state]);
  const recentOrders = state.orders.slice(0, 5);

  const monthBars = [
    { month: 'Jul', value: 42000 },
    { month: 'Aug', value: 58000 },
    { month: 'Sep', value: 51000 },
    { month: 'Oct', value: 69000 },
    { month: 'Nov', value: 84000 },
    { month: 'Dec', value: Math.max(24000, analytics.gmvKes) },
  ];
  const maxBar = Math.max(...monthBars.map((m) => m.value), 1);

  return (
    <section className="space-y-6">
      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 bg-white border border-[#e9e6df] rounded-[9px]">
          <p className="text-xs text-[#77736d]">Demo Gross Sales (Non-Cancelled)</p>
          <p className="text-2xl font-bold text-[#24221f] tabular-nums mt-1">
            {formatKes(analytics.gmvKes)}
          </p>
          <p className="text-[11px] text-[#47724a] mt-1 tabular-nums">
            Verified paid: {formatKes(analytics.verifiedPaidKes)}
          </p>
        </div>

        <div className="p-5 bg-white border border-[#e9e6df] rounded-[9px]">
          <p className="text-xs text-[#77736d]">Active Orders</p>
          <p className="text-2xl font-bold text-[#24221f] tabular-nums mt-1">
            {analytics.totalOrders}
          </p>
          <p className="text-[11px] text-[#946a27] mt-1 tabular-nums">
            {analytics.pendingVerificationCount} awaiting M-Pesa check ·{' '}
            {analytics.pendingFulfillmentCount} in fulfillment
          </p>
        </div>

        <div className="p-5 bg-white border border-[#e9e6df] rounded-[9px]">
          <p className="text-xs text-[#77736d]">Catalog Stock Units</p>
          <p className="text-2xl font-bold text-[#24221f] tabular-nums mt-1">
            {analytics.totalStockUnits.toLocaleString('en-KE')}
          </p>
          <p className="text-[11px] text-[#b94b42] mt-1 tabular-nums">
            {analytics.lowStockVariants.length} low-stock variants (≤ 10)
          </p>
        </div>

        <div className="p-5 bg-white border border-[#e9e6df] rounded-[9px]">
          <p className="text-xs text-[#77736d]">Service Queue</p>
          <p className="text-2xl font-bold text-[#24221f] tabular-nums mt-1">
            {analytics.openReturnsCount + analytics.openTicketsCount}
          </p>
          <p className="text-[11px] text-[#77736d] mt-1 tabular-nums">
            {analytics.openReturnsCount} open return · {analytics.openTicketsCount} open ticket
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 6-Month Demo Revenue Trend */}
        <div className="lg:col-span-7 p-5 bg-white border border-[#e9e6df] rounded-[9px] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#24221f]">
                Simulated 6-Month Sales Trend
              </h2>
              <p className="text-xs text-[#77736d]">
                Jul–Nov illustrative placeholder baseline · Dec reflects live demo orders
              </p>
            </div>
          </div>

          <div className="h-[190px] flex items-end gap-3 pt-4">
            {monthBars.map((bar) => {
              const heightPct = Math.max(12, Math.round((bar.value / maxBar) * 100));
              return (
                <div key={bar.month} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[10px] font-mono text-[#77736d] tabular-nums">
                    {Math.round(bar.value / 1000)}k
                  </span>
                  <div className="w-full max-w-[44px] bg-[#f5f2eb] rounded-t-[6px] h-[135px] flex items-end overflow-hidden">
                    <div
                      className="w-full bg-[#24221f] rounded-t-[6px] transition-all"
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-[#4f4b45]">{bar.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Low Stock Alert Panel */}
        <div className="lg:col-span-5 p-5 bg-white border border-[#e9e6df] rounded-[9px] space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#24221f] flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-[#946a27]" aria-hidden="true" />
              <span>Low Stock Watchlist (≤ 10)</span>
            </h2>
            <Link to="/staff/inventory" className="text-xs font-semibold text-[#24221f] underline">
              Adjust stock
            </Link>
          </div>

          {analytics.lowStockVariants.length === 0 ? (
            <p className="text-sm text-[#77736d] py-6">All variants have more than 10 units.</p>
          ) : (
            <ul className="divide-y divide-[#f0ede6] text-xs">
              {analytics.lowStockVariants.slice(0, 6).map((item) => (
                <li key={item.sku} className="py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[#24221f]">{item.productName}</p>
                    <p className="text-[#77736d] font-mono">
                      {item.variantLabel} · {item.sku}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded font-mono font-bold tabular-nums ${
                      item.stock <= 5
                        ? 'bg-[#f9e9e7] text-[#a64b42]'
                        : 'bg-[#fff3db] text-[#946a27]'
                    }`}
                  >
                    {item.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white border border-[#e9e6df] rounded-[9px] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#e9e6df] flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#24221f]">Recent Demo Orders</h2>
          <Link to="/staff/orders" className="text-xs font-semibold text-[#24221f] underline">
            Manage all orders
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#f5f2eb] text-[11px] uppercase tracking-wider text-[#77736d]">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Order</th>
                <th className="py-2.5 px-4 font-semibold">Customer</th>
                <th className="py-2.5 px-4 font-semibold">Method</th>
                <th className="py-2.5 px-4 font-semibold">Payment</th>
                <th className="py-2.5 px-4 font-semibold">Status</th>
                <th className="py-2.5 px-4 font-semibold text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ede6]">
              {recentOrders.map((order) => (
                <tr key={order.id}>
                  <td className="py-3 px-4 font-mono font-semibold">{order.orderNumber}</td>
                  <td className="py-3 px-4">{order.customerName}</td>
                  <td className="py-3 px-4 text-xs text-[#77736d]">
                    {order.paymentMethod === 'mpesa_manual' ? 'Manual M-Pesa' : 'Cash on Delivery'}
                  </td>
                  <td className="py-3 px-4">
                    <PaymentStatusBadge status={order.paymentStatus} />
                  </td>
                  <td className="py-3 px-4">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="py-3 px-4 text-right font-semibold tabular-nums">
                    {formatKes(order.totalKes)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export function StaffProductsPage() {
  const { state, upsertProduct } = useDemoStore();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ProductCategory | 'All'>('All');
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Home & Living');
  const [brand, setBrand] = useState('TheChrismassFrost Home');
  const [desc, setDesc] = useState('');
  const [imageUrl, setImageUrl] = useState(ARTWORK_OPTIONS[0].value);
  const [variantLabel, setVariantLabel] = useState('Standard');
  const [sku, setSku] = useState('NOV-NEW-001');
  const [priceKes, setPriceKes] = useState(2999);
  const [compareAtKes, setCompareAtKes] = useState(3999);
  const [stock, setStock] = useState(15);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.products.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.variants.some((v) => v.sku.toLowerCase().includes(q))
      );
    });
  }, [state.products, search, categoryFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `P${Date.now().toString().slice(-4)}`;
    upsertProduct({
      id,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: name.trim(),
      category,
      brand: brand.trim() || 'TheChrismassFrost Studio',
      shortDescription: desc.trim(),
      description: `${desc.trim()} (Added locally in Staff Desk demo).`,
      originNote: 'Staff Portal Demo Entry',
      specs: ['Added locally in Staff Desk demo'],
      imageUrl,
      featured: false,
      active: true,
      rating: 4.7,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
      variants: [
        {
          id: `${id}-v1`,
          label: variantLabel.trim() || 'Standard',
          sku: sku.trim().toUpperCase(),
          priceKes: Math.max(100, Number(priceKes)),
          compareAtPriceKes:
            Number(compareAtKes) > Number(priceKes) ? Number(compareAtKes) : undefined,
          stock: Math.max(0, Number(stock)),
        },
      ],
      reviews: [],
    });
    setName('');
    setDesc('');
    setShowForm(false);
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-[#77736d]">
            {state.products.length} demo SKUs across {PRODUCT_CATEGORIES.length} Kenyan categories
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#24221f] text-white rounded-[6px] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{showForm ? 'Close Form' : 'Add Product'}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="p-5 bg-white border border-[#e9e6df] rounded-[9px] grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Product Name"
            aria-label="New product name"
            className="px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ProductCategory)}
            aria-label="Category"
            className="px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
          >
            {PRODUCT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="Brand"
            aria-label="Brand"
            className="px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
          />
          <input
            type="text"
            required
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Short product description"
            aria-label="Short product description"
            className="sm:col-span-2 px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
          />
          <select
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            aria-label="Product illustration"
            className="px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
          >
            {ARTWORK_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            placeholder="SKU"
            aria-label="SKU"
            className="px-3 py-2 text-sm font-mono bg-white border border-[#dedad2] rounded-[6px]"
          />
          <input
            type="text"
            value={variantLabel}
            onChange={(e) => setVariantLabel(e.target.value)}
            placeholder="Option / Color"
            aria-label="Variant label"
            className="px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
          />
          <input
            type="number"
            required
            min={100}
            value={priceKes}
            onChange={(e) => setPriceKes(Number(e.target.value))}
            placeholder="Price (KES)"
            aria-label="Price in KES"
            className="px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
          />
          <input
            type="number"
            min={0}
            value={compareAtKes}
            onChange={(e) => setCompareAtKes(Number(e.target.value))}
            placeholder="Compare-at (KES)"
            aria-label="Compare at price in KES"
            className="px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
          />
          <input
            type="number"
            required
            min={0}
            value={stock}
            onChange={(e) => setStock(Number(e.target.value))}
            placeholder="Initial stock"
            aria-label="Initial stock"
            className="px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
          />
          <button
            type="submit"
            className="px-4 py-2 text-sm font-semibold bg-[#24221f] text-white rounded-[6px] cursor-pointer"
          >
            Save Product
          </button>
        </form>
      )}

      {/* Search + Category Filter */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search
            className="w-4 h-4 text-[#9a948c] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products, brand or SKU..."
            aria-label="Filter catalog products"
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as ProductCategory | 'All')}
          aria-label="Filter by category"
          className="px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
        >
          <option value="All">All Categories</option>
          {PRODUCT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-[#e9e6df] rounded-[9px] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#f5f2eb] text-[11px] uppercase tracking-wider text-[#77736d]">
            <tr>
              <th className="py-3 px-4 font-semibold">Product</th>
              <th className="py-3 px-4 font-semibold">Category</th>
              <th className="py-3 px-4 font-semibold">Price</th>
              <th className="py-3 px-4 font-semibold">Total Stock</th>
              <th className="py-3 px-4 font-semibold">Visibility</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0ede6]">
            {filtered.map((product) => {
              const primary = product.variants[0];
              const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
              return (
                <tr key={product.id}>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-[6px] overflow-hidden bg-[#f5f2eb] shrink-0">
                        <ProductArtwork
                          imageUrl={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full"
                        />
                      </div>
                      <div>
                        <p className="font-semibold text-[#24221f]">{product.name}</p>
                        <p className="text-xs text-[#77736d] font-mono">
                          {product.brand} · {primary?.sku}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#4f4b45]">{product.category}</td>
                  <td className="py-3 px-4 font-semibold tabular-nums">
                    {formatKes(primary?.priceKes ?? 0)}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs tabular-nums">{totalStock}</td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => upsertProduct({ ...product, active: !product.active })}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-[5px] border cursor-pointer ${
                        product.active
                          ? 'bg-[#e9f2e8] border-[#526b55]/30 text-[#47724a]'
                          : 'bg-[#f5f2eb] border-[#dedad2] text-[#77736d]'
                      }`}
                    >
                      {product.active ? 'Active' : 'Archived'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function StaffInventoryPage() {
  const { state, adjustStock } = useDemoStore();
  const [stockDrafts, setStockDrafts] = useState<Record<string, string>>({});

  const allVariants = state.products.flatMap((p) => p.variants);
  const totalUnits = allVariants.reduce((sum, v) => sum + v.stock, 0);
  const lowCount = allVariants.filter((v) => v.stock > 0 && v.stock <= 10).length;
  const outCount = allVariants.filter((v) => v.stock === 0).length;

  return (
    <section className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white border border-[#e9e6df] rounded-[9px]">
          <p className="text-xs text-[#77736d]">Total Units Across Variants</p>
          <p className="text-2xl font-bold text-[#24221f] tabular-nums mt-1">{totalUnits}</p>
        </div>
        <div className="p-4 bg-white border border-[#e9e6df] rounded-[9px]">
          <p className="text-xs text-[#77736d]">Low Stock Variants (1–10)</p>
          <p className="text-2xl font-bold text-[#946a27] tabular-nums mt-1">{lowCount}</p>
        </div>
        <div className="p-4 bg-white border border-[#e9e6df] rounded-[9px]">
          <p className="text-xs text-[#77736d]">Out of Stock Variants</p>
          <p className="text-2xl font-bold text-[#b94b42] tabular-nums mt-1">{outCount}</p>
        </div>
      </div>

      <div className="sm:hidden space-y-2.5">
        {state.products.flatMap((product) =>
          product.variants.map((variant) => (
            <div key={variant.id} className="bg-white border border-[#e9e6df] rounded-[9px] p-3.5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-sm text-[#24221f]">{product.name}</p>
                  <p className="text-xs text-[#77736d]">{variant.label} · <span className="font-mono">{variant.sku}</span></p>
                </div>
                <span className="font-semibold text-xs tabular-nums">{formatKes(variant.priceKes)}</span>
              </div>
              <div className="flex items-center justify-between pt-1.5 border-t border-[#f0ede6]">
                <span className={`font-mono text-xs tabular-nums ${variant.stock <= 10 ? 'text-[#b94b42] font-bold' : 'text-[#4f4b45]'}`}>
                  Stock: {variant.stock}
                </span>
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => adjustStock(product.id, variant.id, variant.stock - 1)}
                    aria-label={`Decrease stock for ${variant.sku}`}
                    className="w-11 h-11 border border-[#dedad2] rounded text-sm cursor-pointer hover:bg-[#f5f2eb]"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustStock(product.id, variant.id, variant.stock + 1)}
                    aria-label={`Increase stock for ${variant.sku}`}
                    className="w-11 h-11 border border-[#dedad2] rounded text-sm cursor-pointer hover:bg-[#f5f2eb]"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          )),
        )}
      </div>

      <div className="hidden sm:block bg-white border border-[#e9e6df] rounded-[9px] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#f5f2eb] text-[11px] uppercase tracking-wider text-[#77736d]">
            <tr>
              <th className="py-3 px-4 font-semibold">Product / Variant</th>
              <th className="py-3 px-4 font-semibold">SKU</th>
              <th className="py-3 px-4 font-semibold">Price</th>
              <th className="py-3 px-4 font-semibold">Stock</th>
              <th className="py-3 px-4 font-semibold">Set Exact Count</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0ede6]">
            {state.products.flatMap((product) =>
              product.variants.map((variant) => {
                const draftKey = variant.id;
                const draftVal = stockDrafts[draftKey] ?? String(variant.stock);
                return (
                  <tr key={variant.id}>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#24221f]">{product.name}</p>
                      <p className="text-xs text-[#77736d]">{variant.label}</p>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[#4f4b45]">{variant.sku}</td>
                    <td className="py-3 px-4 font-semibold tabular-nums">
                      {formatKes(variant.priceKes)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => adjustStock(product.id, variant.id, variant.stock - 1)}
                          aria-label={`Decrease stock for ${variant.sku}`}
                          className="w-7 h-7 border border-[#dedad2] rounded text-xs cursor-pointer hover:bg-[#f5f2eb]"
                        >
                          −
                        </button>
                        <span
                          className={`w-8 text-center font-mono text-xs tabular-nums ${
                            variant.stock <= 10 ? 'text-[#b94b42] font-bold' : ''
                          }`}
                        >
                          {variant.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustStock(product.id, variant.id, variant.stock + 1)}
                          aria-label={`Increase stock for ${variant.sku}`}
                          className="w-7 h-7 border border-[#dedad2] rounded text-xs cursor-pointer hover:bg-[#f5f2eb]"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const parsed = Number(draftVal);
                          if (!Number.isNaN(parsed)) {
                            adjustStock(product.id, variant.id, Math.max(0, Math.round(parsed)));
                          }
                        }}
                        className="inline-flex items-center gap-1.5"
                      >
                        <input
                          type="number"
                          min={0}
                          value={draftVal}
                          onChange={(e) =>
                            setStockDrafts((prev) => ({ ...prev, [draftKey]: e.target.value }))
                          }
                          aria-label={`Set stock for ${variant.sku}`}
                          className="w-20 px-2 py-1 text-xs font-mono border border-[#dedad2] rounded-[5px]"
                        />
                        <button
                          type="submit"
                          className="px-2.5 py-1 text-xs font-semibold bg-[#24221f] text-white rounded-[5px] cursor-pointer"
                        >
                          Set
                        </button>
                      </form>
                    </td>
                  </tr>
                );
              }),
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function StaffOrdersPage() {
  const { state, verifyPayment, advanceOrder, cancelOrder } = useDemoStore();
  const [orderFilter, setOrderFilter] = useState<'all' | 'pending_payment' | 'active'>('all');
  const [courierNotes, setCourierNotes] = useState<Record<string, string>>({});
  const [staffPayNotes, setStaffPayNotes] = useState<Record<string, string>>({});

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'pending_payment') {
      return state.orders.filter(
        (o) =>
          o.paymentStatus === 'pending_verification' ||
          o.paymentStatus === 'awaiting_delivery',
      );
    }
    if (orderFilter === 'active') {
      return state.orders.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled');
    }
    return state.orders;
  }, [state.orders, orderFilter]);

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-[#77736d]">
            M-Pesa and COD orders remain unpaid until manually confirmed in this workspace.
          </p>
        </div>
        <div className="inline-flex p-1 bg-[#e9e6df] rounded-[7px]">
          {(
            [
              ['all', 'All Orders'],
              ['pending_payment', 'Unverified / COD'],
              ['active', 'In Progress'],
            ] as const
          ).map(([key, text]) => (
            <button
              key={key}
              type="button"
              onClick={() => setOrderFilter(key)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-[5px] cursor-pointer ${
                orderFilter === key ? 'bg-white text-[#24221f] shadow-sm' : 'text-[#77736d]'
              }`}
            >
              {text}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filteredOrders.map((order) => (
          <div key={order.id} className="p-5 bg-white border border-[#e9e6df] rounded-[9px] space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-base font-bold text-[#24221f]">
                    {order.orderNumber}
                  </span>
                  <span className="text-xs text-[#77736d]">
                    {order.customerName} ({order.isGuest ? 'Guest' : 'Account'})
                  </span>
                  <span className="text-xs text-[#77736d]">
                    · {formatShortDate(order.createdAt)}
                  </span>
                </div>
                <p className="text-xs text-[#4f4b45]">
                  {order.deliveryZone} · {order.shippingAddress.area}, {order.shippingAddress.county} ·{' '}
                  {order.customerPhone}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <OrderStatusBadge status={order.status} />
                <PaymentStatusBadge status={order.paymentStatus} />
                <span className="text-base font-bold tabular-nums text-[#24221f]">
                  {formatKes(order.totalKes)}
                </span>
              </div>
            </div>

            <div className="text-xs text-[#4f4b45] bg-[#f5f2eb] border border-[#e9e6df] rounded-[6px] p-3 flex flex-wrap items-center justify-between gap-2">
              <span>
                Items:{' '}
                {order.items
                  .map((i) => `${i.productName} (${i.variantLabel}) ×${i.quantity}`)
                  .join(', ')}
              </span>
              {order.mpesaSubmittedCode && (
                <span className="font-mono text-[#24221f] font-semibold">
                  M-Pesa Ref: {order.mpesaSubmittedCode}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-[#f0ede6]">
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#4f4b45]">
                  Manual Payment Verification
                </span>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={staffPayNotes[order.id] ?? ''}
                    onChange={(e) =>
                      setStaffPayNotes((prev) => ({ ...prev, [order.id]: e.target.value }))
                    }
                    placeholder="Staff verification note..."
                    aria-label={`Verification note for ${order.orderNumber}`}
                    className="flex-1 min-w-[160px] px-3 py-1.5 text-xs bg-white border border-[#dedad2] rounded-[6px]"
                  />
                  {order.paymentStatus !== 'paid' && order.status !== 'cancelled' && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          verifyPayment(order.id, 'paid', staffPayNotes[order.id] ?? '')
                        }
                        className="px-3 py-1.5 text-xs font-semibold bg-[#24221f] text-white rounded-[6px] cursor-pointer"
                      >
                        {order.paymentMethod === 'mpesa_manual'
                          ? 'Verify M-Pesa Paid'
                          : 'Mark COD Paid'}
                      </button>
                      {order.paymentMethod === 'mpesa_manual' && (
                        <button
                          type="button"
                          onClick={() =>
                            verifyPayment(
                              order.id,
                              'verification_failed',
                              staffPayNotes[order.id] ?? '',
                            )
                          }
                          className="px-3 py-1.5 text-xs font-semibold text-[#b94b42] border border-[#b94b42]/30 rounded-[6px] cursor-pointer"
                        >
                          Flag Unmatched
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#4f4b45]">Fulfillment Stage</span>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={courierNotes[order.id] ?? order.courierNote ?? ''}
                    onChange={(e) =>
                      setCourierNotes((prev) => ({ ...prev, [order.id]: e.target.value }))
                    }
                    placeholder="Courier / tracking note..."
                    aria-label={`Courier note for ${order.orderNumber}`}
                    className="flex-1 min-w-[150px] px-3 py-1.5 text-xs bg-white border border-[#dedad2] rounded-[6px]"
                  />
                  <select
                    value={order.status}
                    disabled={order.status === 'cancelled'}
                    onChange={(e) => {
                      const next = e.target.value as OrderStatus;
                      if (next === 'cancelled') {
                        cancelOrder(order.id, 'Cancelled by Demo Staff Desk', 'staff');
                      } else {
                        advanceOrder(order.id, next, courierNotes[order.id]);
                      }
                    }}
                    aria-label={`Order status for ${order.orderNumber}`}
                    className="px-3 py-1.5 text-xs bg-white border border-[#dedad2] rounded-[6px]"
                  >
                    <option value="placed">Placed</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="packed">Packed</option>
                    <option value="dispatched">Dispatched</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function StaffServicePage() {
  const { state, updateReturn, replyTicket } = useDemoStore();
  const [returnNotes, setReturnNotes] = useState<Record<string, string>>({});
  const [ticketReplies, setTicketReplies] = useState<Record<string, string>>({});

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h2 className="text-base font-bold text-[#24221f]">
            Return Requests ({state.returns.length})
          </h2>
          {state.returns.map((ret) => (
            <div
              key={ret.id}
              className="p-4 bg-white border border-[#e9e6df] rounded-[9px] space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-xs text-[#77736d]">{ret.orderNumber}</p>
                  <p className="text-sm font-bold text-[#24221f]">{ret.itemSummary}</p>
                  <p className="text-xs text-[#4f4b45] mt-1">
                    Reason: {ret.reason} · Condition: {ret.conditionNote}
                  </p>
                </div>
                <ReturnStatusBadge status={ret.status} />
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#f0ede6]">
                <input
                  type="text"
                  value={returnNotes[ret.id] ?? ret.staffNote ?? ''}
                  onChange={(e) =>
                    setReturnNotes((prev) => ({ ...prev, [ret.id]: e.target.value }))
                  }
                  placeholder="Staff note..."
                  className="flex-1 min-w-[150px] px-3 py-1.5 text-xs bg-white border border-[#dedad2] rounded-[6px]"
                />
                <select
                  value={ret.status}
                  onChange={(e) =>
                    updateReturn(ret.id, e.target.value as ReturnStatus, returnNotes[ret.id] ?? '')
                  }
                  aria-label={`Return status for ${ret.orderNumber}`}
                  className="px-3 py-1.5 text-xs bg-white border border-[#dedad2] rounded-[6px]"
                >
                  <option value="requested">Requested</option>
                  <option value="approved">Approved</option>
                  <option value="received">Received</option>
                  <option value="refunded">Refunded (Demo)</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <h2 className="text-base font-bold text-[#24221f]">
            Support Tickets ({state.tickets.length})
          </h2>
          {state.tickets.map((tkt) => (
            <div
              key={tkt.id}
              className="p-4 bg-white border border-[#e9e6df] rounded-[9px] space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-xs text-[#77736d]">
                    {tkt.ticketNumber} · {tkt.customerName}
                  </p>
                  <p className="text-sm font-bold text-[#24221f]">{tkt.subject}</p>
                  <p className="text-xs text-[#4f4b45] mt-1">
                    Latest: {tkt.messages[tkt.messages.length - 1]?.body}
                  </p>
                </div>
                <TicketStatusBadge status={tkt.status} />
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#f0ede6]">
                <input
                  type="text"
                  value={ticketReplies[tkt.id] ?? ''}
                  onChange={(e) =>
                    setTicketReplies((prev) => ({ ...prev, [tkt.id]: e.target.value }))
                  }
                  placeholder="Write demo staff reply..."
                  className="flex-1 min-w-[160px] px-3 py-1.5 text-xs bg-white border border-[#dedad2] rounded-[6px]"
                />
                <button
                  type="button"
                  onClick={() => {
                    replyTicket(tkt.id, ticketReplies[tkt.id] ?? '', 'in_progress');
                    setTicketReplies((prev) => ({ ...prev, [tkt.id]: '' }));
                  }}
                  className="px-3 py-1.5 text-xs font-semibold bg-[#24221f] text-white rounded-[6px] cursor-pointer"
                >
                  Reply
                </button>
                <button
                  type="button"
                  onClick={() => {
                    replyTicket(tkt.id, ticketReplies[tkt.id] ?? '', 'resolved');
                    setTicketReplies((prev) => ({ ...prev, [tkt.id]: '' }));
                  }}
                  className="px-3 py-1.5 text-xs font-semibold bg-[#526b55] text-white rounded-[6px] cursor-pointer"
                >
                  Resolve
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowUpRight, Plus, Search } from 'lucide-react';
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
  const recentOrders = state.orders.slice(0, 4);

  const monthBars = [
    { month: 'Jul', value: 42000 },
    { month: 'Aug', value: 58000 },
    { month: 'Sep', value: 51000 },
    { month: 'Oct', value: 69000 },
    { month: 'Nov', value: 84000 },
    { month: 'Dec', value: Math.max(24000, analytics.gmvKes) },
  ];
  const maxBar = Math.max(...monthBars.map((m) => m.value), 1);
  const peakIdx = monthBars.reduce((bi, x, i) => (x.value > monthBars[bi].value ? i : bi), 0);

  const totalOrders = state.orders.length;
  const delivered = state.orders.filter((o) => o.status === 'delivered').length;
  const inProg = state.orders.filter((o) =>
    ['pending_verification', 'confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery'].includes(
      o.status,
    ),
  ).length;
  const pctDel = totalOrders ? delivered / totalOrders : 0;
  const pctProg = totalOrders ? inProg / totalOrders : 0;
  const ARC_LEN = 251.33;
  const offCombined = (ARC_LEN * (1 - Math.min(1, pctDel + pctProg))).toFixed(1);
  const offDel = (ARC_LEN * (1 - Math.min(1, pctDel))).toFixed(1);

  const queues = [
    {
      n: analytics.openReturnsCount,
      title: 'Return requests',
      sub: 'Awaiting review',
      to: '/staff/service',
      tone: 'bg-[#fef4dd] text-[#8a5605]',
      tag: 'RT',
    },
    {
      n: analytics.openTicketsCount,
      title: 'Support tickets',
      sub: 'Open customer threads',
      to: '/staff/service',
      tone: 'bg-[#e6f1fb] text-[#1d5488]',
      tag: 'TK',
    },
    {
      n: analytics.pendingVerificationCount,
      title: 'M-Pesa verification',
      sub: 'Awaiting payment check',
      to: '/staff/orders',
      tone: 'bg-[#fde8e6] text-[#a62b22]',
      tag: 'MP',
    },
    {
      n: analytics.lowStockVariants.length,
      title: 'Low-stock alerts',
      sub: 'At or below 10 units',
      to: '/staff/inventory',
      tone: 'bg-[#e6f4ec] text-[#145338]',
      tag: 'SK',
    },
  ];

  const avatarTones = [
    'bg-[#e6f4ec] text-[#145338]',
    'bg-[#e6f1fb] text-[#1d5488]',
    'bg-[#fef4dd] text-[#8a5605]',
    'bg-[#fde8e6] text-[#a62b22]',
  ];

  const initials = (name: string) =>
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0] || '')
      .join('')
      .toUpperCase() || 'CU';

  return (
    <section className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-[-0.03em] text-[#111815] leading-tight">
            Dashboard
          </h1>
          <p className="text-[13.5px] text-[#5d6b64] mt-0.5">
            Track store orders, fulfilment queues, and revenue at a glance.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/staff/products"
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full text-[13.5px] font-semibold text-white bg-gradient-to-br from-[#0d3b26] to-[#1a6b48] hover:from-[#145338] hover:to-[#228458] shadow-[0_4px_12px_rgba(20,83,56,0.22)] transition-all"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Product</span>
          </Link>
          <Link
            to="/staff/reports"
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full text-[13.5px] font-semibold text-[#111815] bg-white border border-[#d2dbd6] hover:border-[#145338] transition-all"
          >
            <span>Reports</span>
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Hero KPI */}
        <div
          className="adm-card-rise rounded-[20px] p-5 text-white flex flex-col justify-between gap-3.5 shadow-[0_12px_26px_rgba(17,72,48,0.2)] hover:-translate-y-0.5 transition-all"
          style={{
            background:
              'radial-gradient(110% 100% at 95% 0%, rgba(79, 186, 132, 0.28), transparent 55%), linear-gradient(145deg, #0d3b26 0%, #1a6b48 100%)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13.5px] font-semibold text-white/90">Demo Gross Sales</span>
            <Link
              to="/staff/reports"
              aria-label="Open Sales Reports"
              className="w-8 h-8 rounded-full bg-white text-[#0d3b26] grid place-items-center hover:scale-105 transition-transform"
            >
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="text-[28px] font-bold tracking-[-0.03em] leading-none tabular-nums">
            {formatKes(analytics.gmvKes)}
          </div>
          <div className="flex items-center gap-2 text-xs text-white/85">
            <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-white/20 text-[#d6f7e4]">
              Verified
            </span>
            <span className="tabular-nums">{formatKes(analytics.verifiedPaidKes)} paid</span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="adm-card-rise bg-white border border-[#e7ece9] rounded-[20px] p-5 flex flex-col justify-between gap-3.5 shadow-[0_1px_2px_rgba(13,32,22,0.04)] hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(13,32,22,0.07)] transition-all">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13.5px] font-semibold text-[#34403a]">Active Orders</span>
            <Link
              to="/staff/orders"
              aria-label="Open Orders"
              className="w-8 h-8 rounded-full border border-[#d2dbd6] bg-white text-[#111815] grid place-items-center hover:bg-[#f1f9f4] hover:border-[#1a6b48] hover:text-[#145338] transition-colors"
            >
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="text-[28px] font-bold tracking-[-0.03em] leading-none tabular-nums text-[#111815]">
            {analytics.totalOrders}
          </div>
          <div className="flex items-center gap-2 text-xs text-[#5d6b64]">
            <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#e6f4ec] text-[#145338]">
              {analytics.pendingFulfillmentCount} to ship
            </span>
            <span>{analytics.pendingVerificationCount} M-Pesa check</span>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="adm-card-rise bg-white border border-[#e7ece9] rounded-[20px] p-5 flex flex-col justify-between gap-3.5 shadow-[0_1px_2px_rgba(13,32,22,0.04)] hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(13,32,22,0.07)] transition-all">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13.5px] font-semibold text-[#34403a]">Returns &amp; Support</span>
            <Link
              to="/staff/service"
              aria-label="Open Returns and Support"
              className="w-8 h-8 rounded-full border border-[#d2dbd6] bg-white text-[#111815] grid place-items-center hover:bg-[#f1f9f4] hover:border-[#1a6b48] hover:text-[#145338] transition-colors"
            >
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="text-[28px] font-bold tracking-[-0.03em] leading-none tabular-nums text-[#111815]">
            {analytics.openReturnsCount + analytics.openTicketsCount}
          </div>
          <div className="flex items-center gap-2 text-xs text-[#5d6b64]">
            <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#e6f4ec] text-[#145338]">
              {analytics.openReturnsCount} returns
            </span>
            <span>{analytics.openTicketsCount} open tickets</span>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="adm-card-rise bg-white border border-[#e7ece9] rounded-[20px] p-5 flex flex-col justify-between gap-3.5 shadow-[0_1px_2px_rgba(13,32,22,0.04)] hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(13,32,22,0.07)] transition-all">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13.5px] font-semibold text-[#34403a]">Low-Stock Variants</span>
            <Link
              to="/staff/inventory"
              aria-label="Open Inventory"
              className="w-8 h-8 rounded-full border border-[#d2dbd6] bg-white text-[#111815] grid place-items-center hover:bg-[#f1f9f4] hover:border-[#1a6b48] hover:text-[#145338] transition-colors"
            >
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="text-[28px] font-bold tracking-[-0.03em] leading-none tabular-nums text-[#111815]">
            {analytics.lowStockVariants.length}
          </div>
          <div className="flex items-center gap-2 text-xs text-[#5d6b64]">
            <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#e6f4ec] text-[#145338]">
              {analytics.totalStockUnits.toLocaleString('en-KE')} units
            </span>
            <span>Threshold: ≤ 10</span>
          </div>
        </div>
      </div>

      {/* Bento Middle Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 6-Month Pill Bar Chart */}
        <section className="lg:col-span-5 bg-white border border-[#e7ece9] rounded-[20px] p-5 flex flex-col shadow-[0_1px_2px_rgba(13,32,22,0.04)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-[16px] font-bold tracking-[-0.015em] text-[#111815]">
                Revenue Analytics
              </h2>
              <span className="text-xs text-[#5d6b64]">
                6-month trend · Dec reflects live demo orders
              </span>
            </div>
            <Link
              to="/staff/reports"
              className="px-3 py-1 rounded-full text-xs font-semibold border border-[#d2dbd6] hover:border-[#145338] text-[#111815]"
            >
              Reports
            </Link>
          </div>

          <div className="grid grid-cols-6 gap-3 items-end h-[186px] pt-7 mt-auto">
            {monthBars.map((bar, idx) => {
              const isPeak = idx === peakIdx;
              const h = Math.max(20, Math.round((bar.value / maxBar) * 100));
              const barColor = isPeak
                ? 'bg-[#0d3b26]'
                : bar.value >= maxBar * 0.65
                  ? 'bg-[#228458]'
                  : 'bg-[#3ba673]';
              return (
                <div key={bar.month} className="flex flex-col items-center justify-end h-full gap-2">
                  <div className="relative w-full max-w-[44px] flex-1 flex items-end justify-center">
                    <div
                      className={`adm-bar-grow w-full rounded-full relative ${barColor} hover:brightness-110 transition-all`}
                      style={{ height: `${h}%`, animationDelay: `${0.15 + idx * 0.05}s` }}
                      title={`${bar.month}: ${formatKes(bar.value)}`}
                    >
                      <span className="absolute -top-6 left-1/2 -translate-x-1/2 bg-white border border-[#e7ece9] rounded-full px-1.5 py-0.5 text-[10px] font-bold text-[#0d3b26] whitespace-nowrap shadow-xs">
                        {Math.round(bar.value / 1000)}k
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#5d6b64]">{bar.month}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Fulfilment Focus */}
        <section className="lg:col-span-3 bg-white border border-[#e7ece9] rounded-[20px] p-5 flex flex-col shadow-[0_1px_2px_rgba(13,32,22,0.04)]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-[16px] font-bold tracking-[-0.015em] text-[#111815]">
              Fulfilment Focus
            </h2>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold ${
                analytics.pendingFulfillmentCount
                  ? 'bg-[#fef4dd] text-[#8a5605]'
                  : 'bg-[#e6f4ec] text-[#145338]'
              }`}
            >
              {analytics.pendingFulfillmentCount ? 'Action needed' : 'All clear'}
            </span>
          </div>
          <div className="text-[19px] font-bold tracking-[-0.02em] text-[#0d3b26] leading-snug mb-2">
            {analytics.pendingFulfillmentCount
              ? `${analytics.pendingFulfillmentCount} order${
                  analytics.pendingFulfillmentCount === 1 ? '' : 's'
                } awaiting a fulfilment step`
              : 'Fulfilment is completely up to date'}
          </div>
          <p className="text-[13px] text-[#5d6b64] leading-relaxed mb-5">
            {analytics.pendingFulfillmentCount
              ? 'Review confirmed, processing, and ready-to-dispatch orders to keep deliveries on schedule.'
              : 'No unshipped orders in the queue right now. Check recent deliveries or stock levels.'}
          </p>
          <div className="mt-auto">
            <Link
              to="/staff/orders"
              className="w-full inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-full text-[13.5px] font-semibold text-white bg-gradient-to-br from-[#0d3b26] to-[#1a6b48] hover:from-[#145338] hover:to-[#228458] shadow-[0_4px_12px_rgba(20,83,56,0.22)] transition-all"
            >
              Review Fulfilment
            </Link>
          </div>
        </section>

        {/* Attention Queue */}
        <section className="lg:col-span-4 bg-white border border-[#e7ece9] rounded-[20px] p-5 flex flex-col shadow-[0_1px_2px_rgba(13,32,22,0.04)]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-[16px] font-bold tracking-[-0.015em] text-[#111815]">
              Attention Queue
            </h2>
            <Link
              to="/staff/inventory"
              className="px-3 py-1 rounded-full text-xs font-semibold border border-[#d2dbd6] hover:border-[#145338] text-[#111815]"
            >
              Inventory
            </Link>
          </div>
          <div className="grid gap-2.5">
            {queues.map((q) => (
              <Link
                key={q.title}
                to={q.to}
                className="flex items-center justify-between gap-3 p-2.5 rounded-[12px] bg-[#f8faf9] border border-transparent hover:bg-[#f1f9f4] hover:border-[#d6e9de] hover:translate-x-0.5 transition-all"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-9 h-9 rounded-[11px] grid place-items-center text-xs font-bold shrink-0 ${q.tone}`}
                  >
                    {q.tag}
                  </span>
                  <div className="min-w-0">
                    <strong className="block text-[13.5px] text-[#111815] truncate">
                      {q.title}
                    </strong>
                    <span className="block text-xs text-[#5d6b64] truncate">{q.sub}</span>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold ${
                    q.n ? 'bg-[#fef4dd] text-[#8a5605]' : 'bg-[#e6f4ec] text-[#145338]'
                  }`}
                >
                  {q.n}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* Bento Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Recent Orders */}
        <section className="lg:col-span-5 bg-white border border-[#e7ece9] rounded-[20px] p-5 flex flex-col shadow-[0_1px_2px_rgba(13,32,22,0.04)]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-[16px] font-bold tracking-[-0.015em] text-[#111815]">
              Recent Orders
            </h2>
            <Link
              to="/staff/orders"
              className="px-3 py-1 rounded-full text-xs font-semibold border border-[#d2dbd6] hover:border-[#145338] text-[#111815]"
            >
              All Orders
            </Link>
          </div>
          <div className="grid gap-2.5">
            {recentOrders.map((o, idx) => (
              <Link
                key={o.id}
                to={`/staff/orders/${encodeURIComponent(o.id)}`}
                className="flex items-center justify-between gap-3 p-2.5 rounded-[12px] bg-[#f8faf9] border border-transparent hover:bg-[#f1f9f4] hover:border-[#d6e9de] hover:translate-x-0.5 transition-all"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-9 h-9 rounded-full grid place-items-center text-xs font-bold shrink-0 ${
                      avatarTones[idx % 4]
                    }`}
                  >
                    {initials(o.customerName)}
                  </span>
                  <div className="min-w-0">
                    <strong className="block text-[13.5px] text-[#111815] truncate">
                      {o.customerName} · {o.orderNumber}
                    </strong>
                    <span className="block text-xs text-[#5d6b64] truncate">
                      {formatShortDate(o.createdAt)} · {formatKes(o.totalKes)}
                    </span>
                  </div>
                </div>
                <OrderStatusBadge status={o.status} />
              </Link>
            ))}
          </div>
        </section>

        {/* Fulfilment Progress Gauge */}
        <section className="lg:col-span-3 bg-white border border-[#e7ece9] rounded-[20px] p-5 flex flex-col shadow-[0_1px_2px_rgba(13,32,22,0.04)]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h2 className="text-[16px] font-bold tracking-[-0.015em] text-[#111815]">
              Fulfilment Progress
            </h2>
            <span className="text-xs text-[#5d6b64]">
              {delivered}/{totalOrders} delivered
            </span>
          </div>
          <div className="flex flex-col items-center justify-center my-auto">
            <svg
              className="w-full max-w-[220px] h-auto overflow-visible"
              viewBox="0 0 200 124"
              role="img"
              aria-label={`${Math.round(pctDel * 100)}% of orders delivered`}
            >
              <path
                d="M 20 105 A 80 80 0 0 1 180 105"
                fill="none"
                stroke="#eef2f0"
                strokeWidth="22"
                strokeLinecap="round"
              />
              {pctProg > 0 && (
                <path
                  className="adm-gauge-arc"
                  d="M 20 105 A 80 80 0 0 1 180 105"
                  fill="none"
                  stroke="#145338"
                  strokeWidth="22"
                  strokeLinecap="round"
                  style={{ '--target-offset': offCombined } as React.CSSProperties}
                />
              )}
              {pctDel > 0 && (
                <path
                  className="adm-gauge-arc"
                  d="M 20 105 A 80 80 0 0 1 180 105"
                  fill="none"
                  stroke="#228458"
                  strokeWidth="22"
                  strokeLinecap="round"
                  style={{ '--target-offset': offDel } as React.CSSProperties}
                />
              )}
              <text
                x="100"
                y="92"
                textAnchor="middle"
                fontSize="30"
                fontWeight="700"
                fill="#111815"
              >
                {Math.round(pctDel * 100)}%
              </text>
              <text
                x="100"
                y="112"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="600"
                fill="#5d6b64"
              >
                Orders Delivered
              </text>
            </svg>
            <div className="flex flex-wrap justify-center gap-3 mt-2 text-[11.5px] text-[#5d6b64]">
              <span className="inline-flex items-center gap-1.5">
                <i className="w-2.5 h-2.5 rounded-full bg-[#228458] inline-block" />
                Delivered ({delivered})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <i className="w-2.5 h-2.5 rounded-full bg-[#145338] inline-block" />
                In Progress ({inProg})
              </span>
            </div>
          </div>
        </section>

        {/* Dark Wavy Emerald Store Pulse Card */}
        <section
          className="lg:col-span-4 relative overflow-hidden rounded-[20px] p-5 text-white flex flex-col justify-between"
          style={{
            background:
              'radial-gradient(95% 85% at 85% 15%, rgba(59, 166, 115, 0.36), transparent 60%), radial-gradient(85% 85% at 15% 95%, rgba(26, 107, 72, 0.55), transparent 62%), linear-gradient(150deg, #062116 0%, #0b2e1e 55%, #124830 100%)',
          }}
        >
          <svg
            className="adm-wave-drift absolute -inset-2 w-[calc(100%+16px)] h-[calc(100%+16px)] opacity-25 pointer-events-none"
            viewBox="0 0 320 220"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M-20 180 C60 110, 140 230, 240 130 C280 90, 310 105, 340 80"
              fill="none"
              stroke="#5ed49a"
              strokeWidth="2"
            />
            <path
              d="M-20 150 C70 80, 160 200, 260 95 C295 60, 315 70, 340 50"
              fill="none"
              stroke="#5ed49a"
              strokeWidth="1.5"
            />
            <path
              d="M-20 205 C80 140, 150 245, 255 160 C295 125, 315 135, 340 115"
              fill="none"
              stroke="#5ed49a"
              strokeWidth="1.5"
            />
          </svg>
          <div className="relative z-10 flex flex-col justify-between h-full gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-bold text-white">Store Pulse</h2>
              <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-white/15 text-[#d6f7e4]">
                Verified Paid
              </span>
            </div>
            <div>
              <div className="text-[28px] font-bold tracking-[-0.025em] leading-tight tabular-nums">
                {formatKes(analytics.verifiedPaidKes)}
              </div>
              <div className="text-[12.5px] text-white/80 mt-1">
                {analytics.totalOrders} orders · {analytics.customerDirectory.length} customers
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Link
                to="/staff/reports"
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/15 hover:bg-white/25 text-white border border-white/25 transition-colors"
              >
                View Reports
              </Link>
              <Link
                to="/staff/settings"
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/20 text-[#d6f7e4] border border-white/20 transition-colors"
              >
                Settings
              </Link>
            </div>
          </div>
        </section>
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

      <div className="bg-white border border-[#e9e6df] rounded-[9px] overflow-x-auto">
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
  const [orderFilter, setOrderFilter] = useState<'all' | 'pending_payment' | 'active' | 'delivered'>('all');
  const [search, setSearch] = useState('');
  const [courierNotes, setCourierNotes] = useState<Record<string, string>>({});
  const [staffPayNotes, setStaffPayNotes] = useState<Record<string, string>>({});

  const counts = useMemo(() => {
    const pendingPayment = state.orders.filter(
      (o) => o.paymentStatus === 'pending_verification' || o.paymentStatus === 'awaiting_delivery',
    ).length;
    const active = state.orders.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled').length;
    const delivered = state.orders.filter((o) => o.status === 'delivered').length;
    return { total: state.orders.length, pendingPayment, active, delivered };
  }, [state.orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.orders.filter((o) => {
      if (
        orderFilter === 'pending_payment' &&
        o.paymentStatus !== 'pending_verification' &&
        o.paymentStatus !== 'awaiting_delivery'
      ) {
        return false;
      }
      if (orderFilter === 'active' && (o.status === 'delivered' || o.status === 'cancelled')) {
        return false;
      }
      if (orderFilter === 'delivered' && o.status !== 'delivered') {
        return false;
      }
      if (!q) return true;
      return `${o.orderNumber} ${o.customerName} ${o.customerEmail} ${o.customerPhone} ${o.mpesaSubmittedCode ?? ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [state.orders, orderFilter, search]);

  return (
    <section className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-[-0.03em] text-[#111815] leading-tight">
            Orders
          </h1>
          <p className="text-[13.5px] text-[#5d6b64] mt-0.5">
            Showing {filteredOrders.length} of {state.orders.length} orders · M-Pesa and COD orders
            remain unpaid until manually confirmed.
          </p>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div
          className="rounded-[18px] p-4 text-white shadow-[0_10px_24px_rgba(17,72,48,0.18)]"
          style={{
            background:
              'radial-gradient(110% 100% at 95% 0%, rgba(79, 186, 132, 0.28), transparent 55%), linear-gradient(145deg, #0d3b26 0%, #1a6b48 100%)',
          }}
        >
          <span className="text-xs font-semibold text-white/85">Total Orders</span>
          <div className="text-2xl font-bold tabular-nums mt-1">{counts.total}</div>
        </div>
        <div className="bg-white border border-[#e7ece9] rounded-[18px] p-4 shadow-[0_1px_2px_rgba(13,32,22,0.04)]">
          <span className="text-xs font-semibold text-[#5d6b64]">Unverified / COD</span>
          <div className="text-2xl font-bold tabular-nums text-[#8a5605] mt-1">
            {counts.pendingPayment}
          </div>
        </div>
        <div className="bg-white border border-[#e7ece9] rounded-[18px] p-4 shadow-[0_1px_2px_rgba(13,32,22,0.04)]">
          <span className="text-xs font-semibold text-[#5d6b64]">In Progress</span>
          <div className="text-2xl font-bold tabular-nums text-[#145338] mt-1">
            {counts.active}
          </div>
        </div>
        <div className="bg-white border border-[#e7ece9] rounded-[18px] p-4 shadow-[0_1px_2px_rgba(13,32,22,0.04)]">
          <span className="text-xs font-semibold text-[#5d6b64]">Delivered</span>
          <div className="text-2xl font-bold tabular-nums text-[#111815] mt-1">
            {counts.delivered}
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white border border-[#e7ece9] rounded-[20px] p-4 flex flex-wrap items-center justify-between gap-3 shadow-[0_1px_2px_rgba(13,32,22,0.04)]">
        <div className="relative w-full sm:w-80">
          <Search
            className="w-4 h-4 text-[#5d6b64] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, customer, phone, M-Pesa..."
            aria-label="Search orders"
            className="w-full min-h-[38px] pl-10 pr-3 py-1.5 text-[13px] bg-[#f8faf9] border border-[#d2dbd6] rounded-full focus:outline-none focus:bg-white focus:border-[#1a6b48] focus:ring-3 focus:ring-[#1a6b48]/12"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 bg-[#f4f6f5] border border-[#e7ece9] rounded-full">
            {(
              [
                ['all', 'All'],
                ['pending_payment', 'Unverified / COD'],
                ['active', 'In Progress'],
                ['delivered', 'Delivered'],
              ] as const
            ).map(([key, text]) => (
              <button
                key={key}
                type="button"
                onClick={() => setOrderFilter(key)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-full cursor-pointer transition-all ${
                  orderFilter === key
                    ? 'bg-white text-[#111815] shadow-xs'
                    : 'text-[#5d6b64] hover:text-[#111815]'
                }`}
              >
                {text}
              </button>
            ))}
          </div>
          {(search || orderFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setOrderFilter('all');
              }}
              className="px-3 py-1.5 text-xs font-semibold text-[#145338] bg-[#e6f4ec] hover:bg-[#d5ecdf] rounded-full cursor-pointer transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Order Cards */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white border border-[#e7ece9] rounded-[20px] p-10 text-center space-y-3 shadow-[0_1px_2px_rgba(13,32,22,0.04)]">
          <p className="text-sm font-semibold text-[#111815]">No orders match your current filters.</p>
          <p className="text-xs text-[#5d6b64]">
            Try clearing your search query or switching to All Orders.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setOrderFilter('all');
            }}
            className="inline-flex items-center px-4 py-2 rounded-full text-xs font-semibold text-white bg-gradient-to-br from-[#0d3b26] to-[#1a6b48] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="p-5 bg-white border border-[#e7ece9] rounded-[20px] space-y-4 shadow-[0_1px_2px_rgba(13,32,22,0.04)] hover:shadow-[0_10px_30px_rgba(13,32,22,0.07)] hover:border-[#d2dbd6] transition-all"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-base font-bold text-[#111815]">
                      {order.orderNumber}
                    </span>
                    <span className="text-xs font-medium text-[#34403a]">
                      {order.customerName}{' '}
                      <span className="text-[#5d6b64]">({order.isGuest ? 'Guest' : 'Account'})</span>
                    </span>
                    <span className="text-xs text-[#5d6b64]">
                      · {formatShortDate(order.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-[#5d6b64]">
                    {order.deliveryZone} · {order.shippingAddress.area},{' '}
                    {order.shippingAddress.county} · {order.customerPhone}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <OrderStatusBadge status={order.status} />
                  <PaymentStatusBadge status={order.paymentStatus} />
                  <span className="text-base font-bold tabular-nums text-[#111815] pl-1">
                    {formatKes(order.totalKes)}
                  </span>
                </div>
              </div>

              <div className="text-xs text-[#34403a] bg-[#f8faf9] border border-[#e7ece9] rounded-[12px] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong className="text-[#111815]">Items:</strong>{' '}
                  {order.items
                    .map((i) => `${i.productName} (${i.variantLabel}) ×${i.quantity}`)
                    .join(', ')}
                </span>
                {order.mpesaSubmittedCode && (
                  <span className="font-mono px-2 py-0.5 rounded-md bg-[#e6f4ec] text-[#145338] font-semibold">
                    M-Pesa Ref: {order.mpesaSubmittedCode}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-3 border-t border-[#e7ece9]">
                <div className="space-y-2">
                  <span className="block text-xs font-semibold text-[#34403a]">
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
                      className="flex-1 min-w-[160px] min-h-[36px] px-3 py-1.5 text-xs bg-white border border-[#d2dbd6] rounded-[12px] focus:outline-none focus:border-[#1a6b48] focus:ring-3 focus:ring-[#1a6b48]/12"
                    />
                    {order.paymentStatus !== 'paid' && order.status !== 'cancelled' && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            verifyPayment(order.id, 'paid', staffPayNotes[order.id] ?? '')
                          }
                          className="px-3.5 py-1.5 text-xs font-semibold bg-gradient-to-br from-[#0d3b26] to-[#1a6b48] hover:from-[#145338] hover:to-[#228458] text-white rounded-full shadow-xs cursor-pointer transition-all"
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
                            className="px-3.5 py-1.5 text-xs font-semibold text-[#a62b22] bg-[#fde8e6] hover:bg-[#fbd5d2] rounded-full cursor-pointer transition-colors"
                          >
                            Flag Unmatched
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="block text-xs font-semibold text-[#34403a]">
                    Fulfillment Stage
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={courierNotes[order.id] ?? order.courierNote ?? ''}
                      onChange={(e) =>
                        setCourierNotes((prev) => ({ ...prev, [order.id]: e.target.value }))
                      }
                      placeholder="Courier / tracking note..."
                      aria-label={`Courier note for ${order.orderNumber}`}
                      className="flex-1 min-w-[150px] min-h-[36px] px-3 py-1.5 text-xs bg-white border border-[#d2dbd6] rounded-[12px] focus:outline-none focus:border-[#1a6b48] focus:ring-3 focus:ring-[#1a6b48]/12"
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
                      className="min-h-[36px] px-3 py-1.5 text-xs font-semibold bg-white border border-[#d2dbd6] rounded-[12px] text-[#111815] focus:outline-none focus:border-[#1a6b48] focus:ring-3 focus:ring-[#1a6b48]/12"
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
      )}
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

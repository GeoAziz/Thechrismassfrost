import { useMemo, useState } from 'react';
import { BarChart3, RotateCcw, Search } from 'lucide-react';
import { PaymentStatusBadge } from '../components/StatusLabel';
import { useDemoStore } from '../context/DemoStoreContext';
import {
  computeDemoAnalytics,
  formatKes,
  formatShortDate,
} from '../lib/demoRepository';
import {
  PRODUCT_CATEGORIES,
  type ProductCategory,
  type StoreSettings,
} from '../types/store';

export function StaffCustomersPage() {
  const { state } = useDemoStore();
  const [search, setSearch] = useState('');
  const analytics = useMemo(() => computeDemoAnalytics(state), [state]);

  const rows = analytics.customerDirectory.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q)
    );
  });

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#77736d]">
          Aggregated placeholder customer accounts and guest checkouts ({rows.length}).
        </p>
        <div className="relative w-full sm:w-72">
          <Search
            className="w-4 h-4 text-[#9a948c] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers..."
            aria-label="Search customer directory"
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#dedad2] rounded-[6px]"
          />
        </div>
      </div>

      <div className="sm:hidden space-y-2.5">
        {rows.map((row) => (
          <div key={row.email} className="bg-white border border-[#e9e6df] rounded-[9px] p-3.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-sm text-[#24221f]">{row.name}</span>
              <span className="px-2 py-0.5 rounded bg-[#f5f2eb] text-[#4f4b45] text-[11px] font-medium">
                {row.isGuestOnly ? 'Guest' : 'Account'}
              </span>
            </div>
            <p className="text-xs text-[#4f4b45] break-all">{row.email} · {row.phone}</p>
            <div className="flex items-center justify-between pt-1 border-t border-[#f0ede6] text-xs">
              <span className="text-[#77736d]">Orders: <b className="text-[#24221f] tabular-nums">{row.orders}</b></span>
              <span className="font-semibold text-[#24221f] tabular-nums">{formatKes(row.spentKes)}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="hidden sm:block bg-white border border-[#e9e6df] rounded-[9px] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#f5f2eb] text-[11px] uppercase tracking-wider text-[#77736d]">
            <tr>
              <th className="py-3 px-4 font-semibold">Customer</th>
              <th className="py-3 px-4 font-semibold">Email</th>
              <th className="py-3 px-4 font-semibold">Phone</th>
              <th className="py-3 px-4 font-semibold">Type</th>
              <th className="py-3 px-4 font-semibold">Orders</th>
              <th className="py-3 px-4 font-semibold text-right">Lifetime Spend</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0ede6]">
            {rows.map((row) => (
              <tr key={row.email}>
                <td className="py-3 px-4 font-semibold text-[#24221f]">{row.name}</td>
                <td className="py-3 px-4 text-xs text-[#4f4b45]">{row.email}</td>
                <td className="py-3 px-4 text-xs text-[#4f4b45]">{row.phone}</td>
                <td className="py-3 px-4 text-xs">
                  <span className="px-2 py-0.5 rounded bg-[#f5f2eb] text-[#4f4b45] font-medium">
                    {row.isGuestOnly ? 'Guest' : 'Account'}
                  </span>
                </td>
                <td className="py-3 px-4 font-mono text-xs tabular-nums">{row.orders}</td>
                <td className="py-3 px-4 text-right font-semibold tabular-nums">
                  {formatKes(row.spentKes)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function StaffPaymentsPage() {
  const { state } = useDemoStore();
  const paidOrders = state.orders.filter((o) => o.paymentStatus === 'paid');
  const pendingOrders = state.orders.filter(
    (o) =>
      o.paymentStatus === 'pending_verification' || o.paymentStatus === 'awaiting_delivery',
  );

  return (
    <section className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white border border-[#e9e6df] rounded-[9px]">
          <p className="text-xs text-[#77736d]">Verified Paid Volume</p>
          <p className="text-2xl font-bold text-[#47724a] tabular-nums mt-1">
            {formatKes(paidOrders.reduce((s, o) => s + o.totalKes, 0))}
          </p>
        </div>
        <div className="p-4 bg-white border border-[#e9e6df] rounded-[9px]">
          <p className="text-xs text-[#77736d]">Pending M-Pesa / COD</p>
          <p className="text-2xl font-bold text-[#946a27] tabular-nums mt-1">
            {formatKes(pendingOrders.reduce((s, o) => s + o.totalKes, 0))}
          </p>
        </div>
        <div className="p-4 bg-white border border-[#e9e6df] rounded-[9px]">
          <p className="text-xs text-[#77736d]">Payment Settlement Note</p>
          <p className="text-xs text-[#4f4b45] mt-1.5">
            Simulated Paybill {state.settings.placeholderPaybill} &amp; COD only. Verify codes
            under Staff Orders.
          </p>
        </div>
      </div>

      <div className="bg-white border border-[#e9e6df] rounded-[9px] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#f5f2eb] text-[11px] uppercase tracking-wider text-[#77736d]">
            <tr>
              <th className="py-3 px-4 font-semibold">Reference / Mode</th>
              <th className="py-3 px-4 font-semibold">Order</th>
              <th className="py-3 px-4 font-semibold">Customer</th>
              <th className="py-3 px-4 font-semibold">Date</th>
              <th className="py-3 px-4 font-semibold">Status</th>
              <th className="py-3 px-4 font-semibold text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0ede6]">
            {state.orders.map((order) => (
              <tr key={order.id}>
                <td className="py-3 px-4 font-mono text-xs text-[#24221f]">
                  {order.paymentMethod === 'mpesa_manual'
                    ? order.mpesaSubmittedCode || 'M-PESA (Pending)'
                    : 'CASH ON DELIVERY'}
                </td>
                <td className="py-3 px-4 font-mono font-semibold">{order.orderNumber}</td>
                <td className="py-3 px-4">{order.customerName}</td>
                <td className="py-3 px-4 text-xs text-[#77736d]">
                  {formatShortDate(order.createdAt)}
                </td>
                <td className="py-3 px-4">
                  <PaymentStatusBadge status={order.paymentStatus} />
                </td>
                <td className="py-3 px-4 text-right font-semibold tabular-nums">
                  {formatKes(order.totalKes)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function StaffMarketingPage() {
  const { state, upsertCoupon, upsertCampaign } = useDemoStore();
  const [cpnCode, setCpnCode] = useState('');
  const [cpnDesc, setCpnDesc] = useState('');
  const [cpnType, setCpnType] = useState<'percent' | 'fixed_kes'>('percent');
  const [cpnValue, setCpnValue] = useState(15);
  const [cpnMin, setCpnMin] = useState(2500);

  const [campTitle, setCampTitle] = useState('');
  const [campBanner, setCampBanner] = useState('');
  const [campCategory, setCampCategory] = useState<ProductCategory | 'All'>('All');

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h2 className="text-base font-bold text-[#24221f]">Demo Promo Codes</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              upsertCoupon({
                id: `cpn-${Date.now()}`,
                code: cpnCode.trim().toUpperCase(),
                description: cpnDesc.trim() || 'Demo coupon',
                discountType: cpnType,
                discountValue: Number(cpnValue),
                minOrderKes: Number(cpnMin),
                active: true,
                usageCount: 0,
                expiresAt: '2027-12-31',
              });
              setCpnCode('');
              setCpnDesc('');
            }}
            className="p-4 bg-white border border-[#e9e6df] rounded-[9px] grid grid-cols-2 gap-2.5"
          >
            <input
              type="text"
              required
              value={cpnCode}
              onChange={(e) => setCpnCode(e.target.value)}
              placeholder="Code (e.g. NAIROBI15)"
              aria-label="Coupon code"
              className="px-3 py-2 text-xs font-mono uppercase bg-white border border-[#dedad2] rounded-[6px]"
            />
            <select
              value={cpnType}
              onChange={(e) => setCpnType(e.target.value as 'percent' | 'fixed_kes')}
              aria-label="Discount type"
              className="px-3 py-2 text-xs bg-white border border-[#dedad2] rounded-[6px]"
            >
              <option value="percent">% Off</option>
              <option value="fixed_kes">Fixed KES Off</option>
            </select>
            <input
              type="number"
              required
              min={1}
              value={cpnValue}
              onChange={(e) => setCpnValue(Number(e.target.value))}
              placeholder="Value"
              aria-label="Discount value"
              className="px-3 py-2 text-xs bg-white border border-[#dedad2] rounded-[6px]"
            />
            <input
              type="number"
              required
              min={0}
              value={cpnMin}
              onChange={(e) => setCpnMin(Number(e.target.value))}
              placeholder="Min order KES"
              aria-label="Minimum order KES"
              className="px-3 py-2 text-xs bg-white border border-[#dedad2] rounded-[6px]"
            />
            <input
              type="text"
              value={cpnDesc}
              onChange={(e) => setCpnDesc(e.target.value)}
              placeholder="Description"
              aria-label="Coupon description"
              className="col-span-2 px-3 py-2 text-xs bg-white border border-[#dedad2] rounded-[6px]"
            />
            <button
              type="submit"
              className="col-span-2 py-2 text-xs font-semibold bg-[#24221f] text-white rounded-[6px] cursor-pointer"
            >
              Create Demo Coupon
            </button>
          </form>

          <div className="space-y-2.5">
            {state.coupons.map((cpn) => (
              <div
                key={cpn.id}
                className="p-4 bg-white border border-[#e9e6df] rounded-[9px] flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-mono text-sm font-bold text-[#24221f]">{cpn.code}</p>
                  <p className="text-xs text-[#4f4b45]">{cpn.description}</p>
                  <p className="text-[11px] text-[#77736d] tabular-nums">
                    Min {formatKes(cpn.minOrderKes)} · Used {cpn.usageCount} times
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => upsertCoupon({ ...cpn, active: !cpn.active })}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-[6px] border cursor-pointer ${
                    cpn.active
                      ? 'bg-[#e9f2e8] border-[#526b55]/30 text-[#47724a]'
                      : 'border-[#dedad2] text-[#77736d]'
                  }`}
                >
                  {cpn.active ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-base font-bold text-[#24221f]">Storefront Campaigns</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              upsertCampaign({
                id: `camp-${Date.now()}`,
                title: campTitle.trim(),
                bannerText: campBanner.trim(),
                targetCategory: campCategory,
                active: true,
                startsAt: '2026-12-01',
                endsAt: '2027-06-30',
              });
              setCampTitle('');
              setCampBanner('');
            }}
            className="p-4 bg-white border border-[#e9e6df] rounded-[9px] space-y-2.5"
          >
            <input
              type="text"
              required
              value={campTitle}
              onChange={(e) => setCampTitle(e.target.value)}
              placeholder="Campaign Title"
              aria-label="Campaign title"
              className="w-full px-3 py-2 text-xs bg-white border border-[#dedad2] rounded-[6px]"
            />
            <input
              type="text"
              required
              value={campBanner}
              onChange={(e) => setCampBanner(e.target.value)}
              placeholder="Banner text"
              aria-label="Campaign banner text"
              className="w-full px-3 py-2 text-xs bg-white border border-[#dedad2] rounded-[6px]"
            />
            <select
              value={campCategory}
              onChange={(e) => setCampCategory(e.target.value as ProductCategory | 'All')}
              aria-label="Target category"
              className="w-full px-3 py-2 text-xs bg-white border border-[#dedad2] rounded-[6px]"
            >
              <option value="All">All Categories</option>
              {PRODUCT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="w-full py-2 text-xs font-semibold bg-[#24221f] text-white rounded-[6px] cursor-pointer"
            >
              Add Demo Campaign
            </button>
          </form>

          <div className="space-y-2.5">
            {state.campaigns.map((camp) => (
              <div
                key={camp.id}
                className="p-4 bg-white border border-[#e9e6df] rounded-[9px] flex items-start justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold text-[#24221f]">{camp.title}</p>
                  <p className="text-xs text-[#4f4b45] mt-0.5">{camp.bannerText}</p>
                  <p className="text-[11px] text-[#77736d] mt-1">Category: {camp.targetCategory}</p>
                </div>
                <button
                  type="button"
                  onClick={() => upsertCampaign({ ...camp, active: !camp.active })}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-[6px] border cursor-pointer shrink-0 ${
                    camp.active
                      ? 'bg-[#e9f2e8] border-[#526b55]/30 text-[#47724a]'
                      : 'border-[#dedad2] text-[#77736d]'
                  }`}
                >
                  {camp.active ? 'Live' : 'Inactive'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function StaffDeliveryPage() {
  const { state, upsertDeliveryZone } = useDemoStore();
  const [zoneName, setZoneName] = useState('');
  const [feeKes, setFeeKes] = useState(350);
  const [eta, setEta] = useState('1-2 days');

  return (
    <section className="space-y-6">
      <p className="text-xs text-[#77736d]">
        Configure Kenyan courier delivery zones and fees used in Cart and Checkout. Free delivery
        automatically triggers at {formatKes(state.settings.freeDeliveryThresholdKes)}.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-[#e9e6df] rounded-[9px] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f5f2eb] text-[11px] uppercase tracking-wider text-[#77736d]">
              <tr>
                <th className="py-3 px-4 font-semibold">Delivery Zone</th>
                <th className="py-3 px-4 font-semibold">Fee (KES)</th>
                <th className="py-3 px-4 font-semibold">Estimated Window</th>
                <th className="py-3 px-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ede6]">
              {state.deliveryZones.map((zone) => (
                <tr key={zone.id}>
                  <td className="py-3 px-4 font-semibold text-[#24221f]">{zone.name}</td>
                  <td className="py-3 px-4 tabular-nums">
                    {zone.feeKes === 0 ? 'Free' : formatKes(zone.feeKes)}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#4f4b45]">{zone.estimatedDays}</td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => upsertDeliveryZone({ ...zone, active: !zone.active })}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-[5px] border cursor-pointer ${
                        zone.active
                          ? 'bg-[#e9f2e8] border-[#526b55]/30 text-[#47724a]'
                          : 'bg-[#f5f2eb] border-[#dedad2] text-[#77736d]'
                      }`}
                    >
                      {zone.active ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!zoneName.trim()) return;
            upsertDeliveryZone({
              id: `zone-${Date.now()}`,
              name: zoneName.trim(),
              feeKes: Math.max(0, Number(feeKes)),
              estimatedDays: eta.trim() || '1-3 days',
              active: true,
            });
            setZoneName('');
          }}
          className="lg:col-span-4 p-5 bg-white border border-[#e9e6df] rounded-[9px] space-y-3"
        >
          <h2 className="text-sm font-bold text-[#24221f]">Add Kenyan Delivery Zone</h2>
          <div>
            <label htmlFor="zone-name" className="block text-xs text-[#4f4b45] mb-1">
              Zone Name
            </label>
            <input
              id="zone-name"
              type="text"
              required
              value={zoneName}
              onChange={(e) => setZoneName(e.target.value)}
              placeholder="e.g. Nakuru CBD"
              className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
            />
          </div>
          <div>
            <label htmlFor="zone-fee" className="block text-xs text-[#4f4b45] mb-1">
              Delivery Fee (KES)
            </label>
            <input
              id="zone-fee"
              type="number"
              required
              min={0}
              value={feeKes}
              onChange={(e) => setFeeKes(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
            />
          </div>
          <div>
            <label htmlFor="zone-eta" className="block text-xs text-[#4f4b45] mb-1">
              Estimated Delivery Window
            </label>
            <input
              id="zone-eta"
              type="text"
              required
              value={eta}
              onChange={(e) => setEta(e.target.value)}
              placeholder="1-2 days"
              className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 text-xs font-semibold bg-[#24221f] text-white rounded-[6px] cursor-pointer"
          >
            Add Delivery Zone
          </button>
        </form>
      </div>
    </section>
  );
}

export function StaffReportsPage() {
  const { state } = useDemoStore();
  const analytics = useMemo(() => computeDemoAnalytics(state), [state]);
  const maxCat = Math.max(...Object.values(analytics.categoryTotals), 1);

  return (
    <section className="space-y-6">
      <div className="flex items-center gap-2">
        <BarChart3 className="w-4 h-4 text-[#b18b58]" aria-hidden="true" />
        <p className="text-xs text-[#77736d]">
          Client-side demo reporting aggregated from current localStorage orders.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white border border-[#e9e6df] rounded-[9px]">
          <span className="text-xs text-[#77736d]">Verified Paid Revenue</span>
          <p className="text-2xl font-bold text-[#47724a] tabular-nums mt-1">
            {formatKes(analytics.verifiedPaidKes)}
          </p>
        </div>
        <div className="p-5 bg-white border border-[#e9e6df] rounded-[9px]">
          <span className="text-xs text-[#77736d]">Paid Orders</span>
          <p className="text-2xl font-bold text-[#24221f] tabular-nums mt-1">
            {analytics.paidOrdersCount}
          </p>
        </div>
        <div className="p-5 bg-white border border-[#e9e6df] rounded-[9px]">
          <span className="text-xs text-[#77736d]">Avg Paid Order Value</span>
          <p className="text-2xl font-bold text-[#24221f] tabular-nums mt-1">
            {formatKes(analytics.averagePaidOrderKes)}
          </p>
        </div>
        <div className="p-5 bg-white border border-[#e9e6df] rounded-[9px]">
          <span className="text-xs text-[#77736d]">Total Units Sold (Demo)</span>
          <p className="text-2xl font-bold text-[#24221f] tabular-nums mt-1">
            {analytics.unitsSold}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 bg-white border border-[#e9e6df] rounded-[9px] space-y-4">
          <h2 className="text-sm font-bold text-[#24221f]">
            Sales by Category (All 8 Departments)
          </h2>
          <div className="space-y-3">
            {Object.entries(analytics.categoryTotals).map(([cat, total]) => {
              const pct = Math.round((total / maxCat) * 100);
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[#24221f]">{cat}</span>
                    <span className="font-semibold tabular-nums">{formatKes(total)}</span>
                  </div>
                  <div className="h-2 bg-[#f5f2eb] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#24221f] rounded-full"
                      style={{ width: `${Math.max(total > 0 ? 4 : 0, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-5 bg-white border border-[#e9e6df] rounded-[9px] space-y-3">
          <h2 className="text-sm font-bold text-[#24221f]">Newsletter Demo Signups</h2>
          <p className="text-xs text-[#77736d]">
            Emails captured locally from the storefront footer/newsletter banner:
          </p>
          {state.newsletterSubscriptions.length === 0 ? (
            <p className="text-xs text-[#9a948c] py-3">No demo emails subscribed yet.</p>
          ) : (
            <ul className="space-y-1.5 text-xs font-mono text-[#24221f]">
              {state.newsletterSubscriptions.map((email) => (
                <li key={email} className="px-3 py-1.5 bg-[#f5f2eb] rounded">
                  {email}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

export function StaffSettingsPage() {
  const { state, updateSettings, resetAllDemoData } = useDemoStore();
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(state.settings);
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <section className="space-y-6 max-w-4xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateSettings(settingsDraft);
          setSettingsSaved(true);
        }}
        className="p-6 bg-white border border-[#e9e6df] rounded-[9px] space-y-4"
      >
        <h2 className="text-base font-bold text-[#24221f]">Store Settings (Local Demo Config)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#4f4b45] mb-1">Store Name</label>
            <input
              type="text"
              readOnly
              value={settingsDraft.storeName}
              className="w-full px-3 py-2 text-sm bg-[#f5f2eb] border border-[#dedad2] rounded-[6px] text-[#77736d]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#4f4b45] mb-1">Currency &amp; Market</label>
            <input
              type="text"
              readOnly
              value={`${settingsDraft.currency} · ${settingsDraft.country}`}
              className="w-full px-3 py-2 text-sm bg-[#f5f2eb] border border-[#dedad2] rounded-[6px] text-[#77736d]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#4f4b45] mb-1">
              Free Delivery Threshold (KES)
            </label>
            <input
              type="number"
              min={0}
              value={settingsDraft.freeDeliveryThresholdKes}
              onChange={(e) =>
                setSettingsDraft({
                  ...settingsDraft,
                  freeDeliveryThresholdKes: Number(e.target.value),
                })
              }
              className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#4f4b45] mb-1">Placeholder Paybill Label</label>
            <input
              type="text"
              value={settingsDraft.placeholderPaybill}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, placeholderPaybill: e.target.value })
              }
              className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#4f4b45] mb-1">Placeholder Support Email</label>
            <input
              type="email"
              value={settingsDraft.placeholderSupportEmail}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, placeholderSupportEmail: e.target.value })
              }
              className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#4f4b45] mb-1">Placeholder Support Phone</label>
            <input
              type="text"
              value={settingsDraft.placeholderSupportPhone}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, placeholderSupportPhone: e.target.value })
              }
              className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs text-[#4f4b45] mb-1">Placeholder Studio Address</label>
            <input
              type="text"
              value={settingsDraft.placeholderAddress}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, placeholderAddress: e.target.value })
              }
              className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
            />
          </div>
        </div>

        {settingsSaved && (
          <p className="text-xs text-[#47724a] font-medium">Demo store settings updated locally.</p>
        )}

        <button
          type="submit"
          className="px-5 py-2.5 bg-[#24221f] text-white text-sm font-semibold rounded-[6px] cursor-pointer"
        >
          Save Settings
        </button>
      </form>

      <div className="p-6 bg-white border border-[#e9e6df] rounded-[9px] flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-[#24221f]">Reset Local Demo Dataset</h3>
          <p className="text-xs text-[#77736d] mt-0.5">
            Clears any localStorage edits and restores the 22 seeded products, 4 orders, and 6
            delivery zones.
          </p>
        </div>

        {confirmReset ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                resetAllDemoData();
                setConfirmReset(false);
              }}
              className="px-4 py-2 text-xs font-semibold bg-[#b94b42] text-white rounded-[6px] cursor-pointer"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-4 py-2 text-xs font-semibold border border-[#dedad2] rounded-[6px] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-[#dedad2] rounded-[6px] hover:bg-[#f5f2eb] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Demo Data</span>
          </button>
        )}
      </div>
    </section>
  );
}

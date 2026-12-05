import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, MapPin, Plus, Trash2, User } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  ReturnStatusBadge,
} from '../components/StatusLabel';
import { useDemoStore } from '../context/DemoStoreContext';
import { KENYA_COUNTIES } from '../data/seedData';
import { formatKes, formatShortDate } from '../lib/demoRepository';

export function AccountPage() {
  const {
    state,
    activeCustomer: customer,
    wishlistIds,
    signIn,
    registerAccount,
    signOut,
    saveAddress,
    removeAddress,
    toggleSavedProduct,
    addItemToBag,
  } = useDemoStore();

  const wishlistProducts = state.products.filter((p) => p.active && wishlistIds.includes(p.id));

  const [authTab, setAuthTab] = useState<'signin' | 'register'>('signin');
  const [loginEmail, setLoginEmail] = useState('amina.demo@thechrismassfrost.example');
  const [loginPass, setLoginPass] = useState('demo-password');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('+254 7');
  const [regPass, setRegPass] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState('');
  const [addrName, setAddrName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrCounty, setAddrCounty] = useState('Nairobi');
  const [addrArea, setAddrArea] = useState('');
  const [addrLandmark, setAddrLandmark] = useState('');
  const [addrDefault, setAddrDefault] = useState(false);

  const customerOrders = customer
    ? state.orders.filter((o) => o.customerId === customer.id)
    : [];
  const customerReturns = customer
    ? state.returns.filter((r) => r.customerId === customer.id)
    : [];

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#e9e6df] pb-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9b7752]">
            Simulated Local Account · No Real Authentication Server
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#24221f] mt-1">
            {customer ? `Welcome, ${customer.name}` : 'My Account'}
          </h1>
        </div>

        {customer && (
          <button
            type="button"
            onClick={signOut}
            className="px-4 py-2 text-xs font-semibold border border-[#dedad2] bg-white rounded-[6px] hover:bg-[#f5f2eb] cursor-pointer self-start sm:self-auto"
          >
            Sign Out (Demo)
          </button>
        )}
      </div>

      {!customer ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 p-6 bg-white border border-[#e9e6df] rounded-[9px] space-y-5">
            <div className="flex gap-2 p-1 bg-[#f5f2eb] rounded-[6px] w-fit">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('signin');
                  setAuthError(null);
                }}
                className={`px-4 py-1.5 text-xs font-semibold rounded-[4px] cursor-pointer ${
                  authTab === 'signin' ? 'bg-white text-[#24221f] shadow-sm' : 'text-[#77736d]'
                }`}
              >
                Sign In (Demo)
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('register');
                  setAuthError(null);
                }}
                className={`px-4 py-1.5 text-xs font-semibold rounded-[4px] cursor-pointer ${
                  authTab === 'register' ? 'bg-white text-[#24221f] shadow-sm' : 'text-[#77736d]'
                }`}
              >
                Create Demo Account
              </button>
            </div>

            {authTab === 'signin' ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setAuthError(signIn(loginEmail, loginPass));
                }}
                className="space-y-3"
              >
                <p className="text-xs text-[#77736d]">
                  Simulated sign-in using localStorage only. Seeded demo accounts (password{' '}
                  <span className="font-mono text-[#24221f]">demo-password</span>):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {state.accounts.slice(0, 3).map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        setLoginEmail(acc.email);
                        setLoginPass(acc.demoPassword);
                        setAuthError(null);
                      }}
                      className="min-h-[44px] sm:min-h-0 px-3 py-2 sm:py-1 text-xs sm:text-[11px] font-medium border border-[#dedad2] bg-[#f5f2eb] rounded hover:bg-[#eee9df] cursor-pointer"
                    >
                      {acc.name}
                    </button>
                  ))}
                </div>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="Demo email"
                  aria-label="Demo email"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
                />
                <input
                  type="password"
                  required
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="Demo password"
                  aria-label="Demo password"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
                />
                {authError && <p className="text-xs text-[#b94b42]">{authError}</p>}
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#24221f] text-white text-sm font-semibold rounded-[6px] hover:bg-[#3a3631] cursor-pointer"
                >
                  Sign In
                </button>
              </form>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setAuthError(
                    registerAccount({
                      name: regName,
                      email: regEmail,
                      phone: regPhone,
                      password: regPass,
                    }),
                  );
                }}
                className="space-y-3"
              >
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Full name"
                  aria-label="Full name"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
                />
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="Email address"
                  aria-label="Email address"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
                />
                <input
                  type="tel"
                  required
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="+254 712 345 678"
                  aria-label="Kenyan phone number"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={regPass}
                  onChange={(e) => setRegPass(e.target.value)}
                  placeholder="Demo password (min 6 chars)"
                  aria-label="Demo password"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
                />
                {authError && <p className="text-xs text-[#b94b42]">{authError}</p>}
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#24221f] text-white text-sm font-semibold rounded-[6px] cursor-pointer"
                >
                  Create Local Demo Account
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-6 p-6 bg-[#f5f2eb] border border-[#e9e6df] rounded-[9px] space-y-3">
            <h2 className="text-lg font-bold text-[#24221f]">Guest Shopping Supported</h2>
            <p className="text-sm text-[#4f4b45] leading-relaxed">
              You do not need an account to browse TheChrismassFrost, save items to your{' '}
              <Link to="/wishlist" className="underline font-semibold text-[#24221f]">
                wishlist
              </Link>
              , or place guest orders at <span className="font-mono">/checkout</span>. Signing into a
              demo account unlocks saved Kenyan delivery addresses and unified order history.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <div className="p-5 bg-white border border-[#e9e6df] rounded-[9px] space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#24221f]">
                <User className="w-4 h-4 text-[#b18b58]" aria-hidden="true" />
                <span>Customer Profile (Placeholder)</span>
              </div>
              <p className="text-sm font-semibold text-[#24221f]">{customer.name}</p>
              <p className="text-xs text-[#77736d]">{customer.email}</p>
              <p className="text-xs text-[#77736d]">{customer.phone}</p>
            </div>

            <div className="p-5 bg-white border border-[#e9e6df] rounded-[9px] space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-[#24221f]">
                  <MapPin className="w-4 h-4 text-[#b18b58]" aria-hidden="true" />
                  <span>Saved Delivery Addresses ({customer.addresses.length})</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAddrName(customer.name);
                    setAddrPhone(customer.phone);
                    setShowAddrForm((v) => !v);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#24221f] hover:text-[#b18b58] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Address</span>
                </button>
              </div>

              {showAddrForm && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveAddress(customer.id, {
                      label: addrLabel || `${addrCounty} Address`,
                      recipientName: addrName,
                      phone: addrPhone,
                      county: addrCounty,
                      area: addrArea,
                      landmark: addrLandmark,
                      isDefault: addrDefault,
                    });
                    setShowAddrForm(false);
                    setAddrLabel('');
                    setAddrArea('');
                    setAddrLandmark('');
                    setAddrDefault(false);
                  }}
                  className="p-3.5 bg-[#f5f2eb] border border-[#e9e6df] rounded-[7px] space-y-2.5"
                >
                  <input
                    type="text"
                    required
                    value={addrLabel}
                    onChange={(e) => setAddrLabel(e.target.value)}
                    placeholder="Label (e.g. Home, Office)"
                    aria-label="Address label"
                    className="w-full px-3 py-1.5 text-xs bg-white border border-[#dedad2] rounded-[6px]"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={addrName}
                      onChange={(e) => setAddrName(e.target.value)}
                      placeholder="Recipient name"
                      aria-label="Recipient name"
                      className="px-3 py-1.5 text-xs bg-white border border-[#dedad2] rounded-[6px]"
                    />
                    <input
                      type="tel"
                      required
                      value={addrPhone}
                      onChange={(e) => setAddrPhone(e.target.value)}
                      placeholder="+254 7XX..."
                      aria-label="Phone"
                      className="px-3 py-1.5 text-xs bg-white border border-[#dedad2] rounded-[6px]"
                    />
                  </div>
                  <select
                    value={addrCounty}
                    onChange={(e) => setAddrCounty(e.target.value)}
                    aria-label="County"
                    className="w-full px-3 py-1.5 text-xs bg-white border border-[#dedad2] rounded-[6px]"
                  >
                    {KENYA_COUNTIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={addrArea}
                    onChange={(e) => setAddrArea(e.target.value)}
                    placeholder="Estate / Road"
                    aria-label="Estate or Road"
                    className="w-full px-3 py-1.5 text-xs bg-white border border-[#dedad2] rounded-[6px]"
                  />
                  <input
                    type="text"
                    required
                    value={addrLandmark}
                    onChange={(e) => setAddrLandmark(e.target.value)}
                    placeholder="Nearest landmark"
                    aria-label="Nearest landmark"
                    className="w-full px-3 py-1.5 text-xs bg-white border border-[#dedad2] rounded-[6px]"
                  />
                  <label className="inline-flex items-center gap-2 text-xs text-[#4f4b45] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={addrDefault}
                      onChange={(e) => setAddrDefault(e.target.checked)}
                      className="accent-[#24221f]"
                    />
                    <span>Set as default</span>
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 text-xs font-semibold bg-[#24221f] text-white rounded-[6px] cursor-pointer"
                    >
                      Save Address
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddrForm(false)}
                      className="px-3.5 py-1.5 text-xs border border-[#dedad2] bg-white rounded-[6px] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <ul className="space-y-2.5">
                {customer.addresses.map((addr) => (
                  <li
                    key={addr.id}
                    className="p-3.5 bg-[#f5f2eb] border border-[#e9e6df] rounded-[7px] flex items-start justify-between gap-3"
                  >
                    <div className="text-xs space-y-0.5">
                      <p className="font-semibold text-[#24221f]">
                        {addr.label}{' '}
                        {addr.isDefault && (
                          <span className="text-[#47724a] font-medium">· Default</span>
                        )}
                      </p>
                      <p className="text-[#4f4b45]">
                        {addr.area}, {addr.county}
                      </p>
                      <p className="text-[#77736d]">{addr.landmark}</p>
                      <p className="text-[#77736d]">{addr.phone}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {!addr.isDefault && (
                        <button
                          type="button"
                          onClick={() => saveAddress(customer.id, { ...addr, isDefault: true })}
                          className="min-h-[44px] sm:min-h-0 inline-flex items-center text-xs sm:text-[11px] font-semibold text-[#24221f] underline cursor-pointer"
                        >
                          Make default
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeAddress(customer.id, addr.id)}
                        aria-label={`Delete ${addr.label}`}
                        className="p-1 text-[#77736d] hover:text-[#b94b42] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="p-5 bg-white border border-[#e9e6df] rounded-[9px] space-y-4">
              <h2 className="text-base font-bold text-[#24221f]">
                Order History ({customerOrders.length})
              </h2>
              {customerOrders.length === 0 ? (
                <p className="text-sm text-[#77736d]">No orders placed under this account yet.</p>
              ) : (
                <ul className="divide-y divide-[#f0ede6]">
                  {customerOrders.map((order) => (
                    <li
                      key={order.id}
                      className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-sm font-bold text-[#24221f]">
                            {order.orderNumber}
                          </span>
                          <span className="text-xs text-[#77736d]">
                            {formatShortDate(order.createdAt)}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <OrderStatusBadge status={order.status} />
                          <PaymentStatusBadge status={order.paymentStatus} />
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold tabular-nums text-[#24221f]">
                          {formatKes(order.totalKes)}
                        </span>
                        <Link
                          to={`/track/${order.orderNumber}`}
                          className="px-3 py-1.5 text-xs font-semibold border border-[#dedad2] rounded-[6px] hover:bg-[#f5f2eb]"
                        >
                          Manage
                        </Link>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="p-5 bg-white border border-[#e9e6df] rounded-[9px] space-y-3">
              <h2 className="text-base font-bold text-[#24221f]">
                Return Requests ({customerReturns.length})
              </h2>
              {customerReturns.length === 0 ? (
                <p className="text-sm text-[#77736d]">No return requests submitted.</p>
              ) : (
                <ul className="space-y-2.5 text-sm">
                  {customerReturns.map((ret) => (
                    <li key={ret.id} className="p-3 bg-[#f5f2eb] border border-[#e9e6df] rounded-[7px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#24221f]">
                          {ret.orderNumber} · {ret.itemSummary}
                        </span>
                        <ReturnStatusBadge status={ret.status} />
                      </div>
                      <p className="text-xs text-[#77736d] mt-1">{ret.reason}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Saved Wishlist Preview */}
      <section className="space-y-4 pt-6 border-t border-[#e9e6df]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-[#b94b42]" aria-hidden="true" />
            <h2 className="text-xl font-bold text-[#24221f]">
              Saved Wishlist ({wishlistProducts.length})
            </h2>
          </div>
          <Link
            to="/wishlist"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#24221f] hover:text-[#b18b58]"
          >
            <span>Open full wishlist</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        {wishlistProducts.length === 0 ? (
          <p className="text-sm text-[#77736d] p-6 bg-white border border-[#e9e6df] rounded-[9px]">
            No items saved yet. Click the heart icon on any item to save it here.
          </p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3.5">
            {wishlistProducts.slice(0, 5).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={true}
                onToggleWishlist={toggleSavedProduct}
                onQuickAdd={(pid, vid) => addItemToBag(pid, vid, 1)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

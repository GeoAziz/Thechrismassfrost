import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { apiRequest, setStaffToken } from '../services/apiClient';

export function StaffLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await apiRequest<{ token: string }>('/api/auth/staff-login', {
      method: 'POST',
      tokenType: 'none',
      body: JSON.stringify({ email, password }),
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setStaffToken(res.data.token);
    navigate('/staff/overview', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#f6f5f2] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white border border-[#e3dfd8] rounded-[8px] p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[6px] bg-[#22211f] text-[#b18b58] grid place-items-center">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#24221f]">Staff Operations Login</h1>
            <p className="text-xs text-[#77736d]">Authorized store personnel only</p>
          </div>
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-[6px] bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="staff-email" className="block text-xs font-semibold text-[#24221f] mb-1">
              Staff Email
            </label>
            <input
              id="staff-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@thechrismassfrost.example"
              className="w-full px-3 py-2 text-sm border border-[#d6d1c8] rounded-[6px] focus:outline-none focus:border-[#24221f]"
            />
          </div>
          <div>
            <label htmlFor="staff-password" className="block text-xs font-semibold text-[#24221f] mb-1">
              Password
            </label>
            <input
              id="staff-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#d6d1c8] rounded-[6px] focus:outline-none focus:border-[#24221f]"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-[#24221f] text-white text-sm font-semibold rounded-[6px] hover:bg-[#3a3732] disabled:opacity-60"
          >
            {submitting ? 'Signing in…' : 'Sign in to Staff Portal'}
          </button>
        </form>

        <div className="pt-3 border-t border-[#ece8e1] flex items-center justify-between text-xs text-[#77736d]">
          <Link to="/" className="hover:text-[#24221f] underline">
            ← Back to Storefront
          </Link>
          <span>Dev: staff@thechrismassfrost.example</span>
        </div>
      </div>
    </div>
  );
}

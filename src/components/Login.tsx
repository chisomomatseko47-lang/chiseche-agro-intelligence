import { useState } from 'react';
import { login } from '../lib/auth';

export default function Login({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Enter your email and password.');
      return;
    }
    setLoading(true);
    setError('');
    const result = await login(email, password);
    setLoading(false);
    if (result.ok) {
      onSuccess();
    } else {
      setError(result.error || 'Login failed.');
    }
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-[#0f0d09] px-4"
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4a7c2f] to-[#2d5016] text-2xl font-bold text-white shadow-lg">
            🌾
          </div>
          <h1 className="text-xl font-bold text-[#f5f0e6]">Chiseche Agro Intelligence</h1>
          <p className="mt-1 text-sm text-[#a39b8b]">Admin access only</p>
        </div>

        {/* Card */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#2a2419] bg-[#17140d] p-6 shadow-2xl"
        >
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#a39b8b]">
            Email
          </label>
          <input
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@chiseche.com"
            className="mb-4 w-full rounded-lg border border-[#2a2419] bg-[#0f0d09] px-3 py-2.5 text-sm text-[#f5f0e6] outline-none transition focus:border-[#4a7c2f]"
          />

          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#a39b8b]">
            Password
          </label>
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mb-4 w-full rounded-lg border border-[#2a2419] bg-[#0f0d09] px-3 py-2.5 text-sm text-[#f5f0e6] outline-none transition focus:border-[#4a7c2f]"
          />

          {error && (
            <div className="mb-4 rounded-lg border border-[#5c2318] bg-[#2a120c] px-3 py-2 text-sm text-[#f0a090]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-gradient-to-br from-[#4a7c2f] to-[#2d5016] py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#6b6355]">
          Chiseche Agro · Grown with purpose. Raised with pride.
        </p>
      </div>
    </div>
  );
}

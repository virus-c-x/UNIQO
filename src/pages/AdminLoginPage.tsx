import React, { useEffect, useState } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';
import { UniqoLogo } from '../components/UniqoLogo';
import { getVerifiedAdminSession, signInAdmin } from '../lib/adminApi';
import { Link, useRouter } from '../lib/router';
import { isSupabaseConfigured } from '../lib/supabase';

export const AdminLoginPage: React.FC = () => {
  const { navigate } = useRouter();
  const [checkingSession, setCheckingSession] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabaseReady = isSupabaseConfigured();

  useEffect(() => {
    let active = true;
    if (!supabaseReady) {
      setCheckingSession(false);
      return;
    }

    getVerifiedAdminSession()
      .then((session) => {
        if (!active) return;
        if (session) {
          navigate('/admin');
        }
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, [navigate, supabaseReady]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabaseReady) return;
    if (!email.trim() || !password) {
      setError('Enter both your studio admin email and password.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await signInAdmin(email, password);
      navigate('/admin');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="optical-refraction-field flex min-h-screen flex-col justify-center bg-white px-5 py-12">
      <div className="mx-auto w-full max-w-[440px]">
        <div className="mb-8 flex items-center justify-between">
          <Link to="/" aria-label="Return to UNIQO Home" className="inline-block">
            <UniqoLogo animated={false} />
          </Link>

          <Link
            to="/"
            className="optical-glass-button inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12px] font-medium text-[#454552] hover:text-[#111115]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Studio</span>
          </Link>
        </div>

        <div className="optical-glass-surface rounded-3xl p-7 sm:p-8">
          <div className="flex items-center gap-2 text-[12px] font-medium text-[#6D28D9]">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Private Studio Access</span>
          </div>

          <h1 className="mt-2 font-display text-[26px] font-semibold tracking-[-0.025em] text-[#111115]">
            UNIQO Admin Sign In
          </h1>
          <p className="mt-1.5 text-[14px] leading-relaxed text-[#52525E]">
            Authorized studio owners only. Public registration is disabled.
          </p>

          {checkingSession ? (
            <div className="mt-6 space-y-3">
              <div className="skeleton-shimmer h-11 w-full rounded-xl" />
              <div className="skeleton-shimmer h-11 w-full rounded-xl" />
              <div className="skeleton-shimmer h-11 w-full rounded-xl" />
            </div>
          ) : !supabaseReady ? (
            <div className="mt-6 rounded-2xl border border-[#6D28D9]/20 bg-[#F5F3FF]/70 p-4 text-[13px] leading-relaxed text-[#2E1065]">
              <p className="font-semibold">Supabase environment variables not configured</p>
              <p className="mt-1.5 text-[#454552]">
                Set <code className="font-mono text-[12px]">VITE_SUPABASE_URL</code> and{' '}
                <code className="font-mono text-[12px]">VITE_SUPABASE_ANON_KEY</code> in your environment or GitHub repository variables, run{' '}
                <code className="font-mono text-[12px]">supabase/schema.sql</code>, and register your owner account in{' '}
                <code className="font-mono text-[12px]">public.admin_users</code>.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-800"
                >
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="admin-email" className="block text-[13px] font-medium text-[#111115]">
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@uniqo.studio"
                  className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-4 py-3 text-[14px] text-[#111115] outline-none focus:border-[#6D28D9]"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-[13px] font-medium text-[#111115]"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-4 py-3 text-[14px] text-[#111115] outline-none focus:border-[#6D28D9]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[#6D28D9] px-5 py-3 text-[14px] font-medium text-white transition-colors hover:bg-[#5B21B6] disabled:opacity-60"
              >
                {submitting ? 'Verifying…' : 'Sign In to Dashboard'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;

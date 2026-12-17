'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import BrandLogo from '@/components/BrandLogo';
import { useToast } from '@/components/ToastProvider';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Lock,
} from 'lucide-react';

export default function LoginPage() {
  const supabase = createClient();
  const router = useRouter();
  const toast = useToast();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setNotice(null);

    try {
      if (mode === 'login') {
        const { data, error: signInErr } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

        if (signInErr) throw signInErr;

        if (data.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('id')
            .eq('id', data.user.id)
            .maybeSingle();

          toast.success(
            profile ? 'Welcome back!' : 'Signed in — please complete your biodata.'
          );
          router.push(profile ? '/matches' : '/register');
          router.refresh();
        }
      } else {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });

        if (signUpErr) throw signUpErr;

        if (data.session) {
          toast.success('Account created! Let’s set up your family biodata.');
          router.push('/register');
          router.refresh();
        } else {
          const msg =
            'Account created. Please check your email to confirm, or sign in once confirmed.';
          setNotice(msg);
          toast.info('Account created! Check your email to confirm.');
          setMode('login');
        }
      }
    } catch (err: any) {
      const errMsg = err.message || 'Authentication failed. Please try again.';
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full rounded-xl bg-[#FAF7F2] border border-[#E3D8C3] px-3.5 py-2.5 text-sm text-[#1E1412] placeholder:text-[#9A8582] focus:outline-none focus:border-[#8B1E2B] transition';

  return (
    <div className="min-h-screen heritage-hero-bg flex flex-col justify-between px-4 py-8">
      {/* Top Bar */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E4B49] hover:text-[#8B1E2B] transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#7A5218] bg-[#FAF3E3] border border-[#EAD9B7] px-3 py-1 rounded-full">
          <Lock className="w-3 h-3 text-[#8B1E2B]" /> Consent-First Community Access
        </span>
      </div>

      {/* Centered Auth Card */}
      <div className="max-w-md w-full mx-auto my-8">
        <div className="bg-[#FFFDF9] rounded-3xl border border-[#E5D8C0] p-6 sm:p-8 shadow-[0_20px_50px_-20px_rgba(36,19,21,0.16)] space-y-6">
          <div className="flex flex-col items-center text-center space-y-2">
            <BrandLogo href="/" />
            <p className="text-xs sm:text-sm text-[#5E4B49] pt-1">
              {mode === 'login'
                ? 'Sign in to view verified community matches & manage interests.'
                : 'Create your member account to start your 4-step family biodata.'}
            </p>
          </div>

          {/* Mode Switcher */}
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#FAF5EB] border border-[#E8DEC8] text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
                setNotice(null);
              }}
              className={`py-2 rounded-xl transition ${
                mode === 'login'
                  ? 'bg-[#8B1E2B] text-white shadow-2xs'
                  : 'text-[#5E4B49] hover:text-[#1E1412]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
                setNotice(null);
              }}
              className={`py-2 rounded-xl transition ${
                mode === 'signup'
                  ? 'bg-[#8B1E2B] text-white shadow-2xs'
                  : 'text-[#5E4B49] hover:text-[#1E1412]'
              }`}
            >
              Register Free
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4F3D3B] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4F3D3B] mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className={`${inputClass} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#735D5A] hover:text-[#8B1E2B] transition"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">
                {error}
              </p>
            )}

            {notice && (
              <p className="text-xs font-medium text-[#196B42] bg-[#EAF6EF] border border-[#C6E6D4] p-3 rounded-xl">
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-5 rounded-full bg-[#8B1E2B] hover:bg-[#701621] text-white text-sm font-semibold shadow-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading
                ? mode === 'login'
                  ? 'Signing In...'
                  : 'Creating Account...'
                : mode === 'login'
                ? 'Sign In'
                : 'Create Account & Continue'}
            </button>
          </form>

          <div className="pt-3 border-t border-[#F0E7D6] flex items-center justify-center gap-2 text-[11px] text-[#6E5956]">
            <ShieldCheck className="w-4 h-4 text-[#9A6B26] shrink-0" />
            <span>
              Profiles are manually reviewed & phone numbers stay hidden until accepted.
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Note */}
      <p className="text-center text-xs text-[#735D5A]">
        © {new Date().getFullYear()} Mahindra Matrimony • Heritage Community Directory
      </p>
    </div>
  );
}

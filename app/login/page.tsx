'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { cn } from '@/lib/utils/format';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type FormData = z.infer<typeof schema>;

const QUICK_LOGINS = [
  { label: 'PM', email: 'pm@nodewave.dev', color: '#0052CC' },
  { label: 'UI/UX', email: 'uiux@nodewave.dev', color: '#6554C0' },
  { label: 'Frontend', email: 'frontend@nodewave.dev', color: '#00875A' },
  { label: 'Backend', email: 'backend@nodewave.dev', color: '#FF8B00' },
  { label: 'Client', email: 'client@nodewave.dev', color: '#DE350B' },
];

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const { user, login, isLoading } = useAuthStore();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(user.role === 'client' ? '/client' : '/dashboard');
    }
  }, [user, isLoading, router]);

  const onSubmit = async (data: FormData) => {
    setError('');
    try {
      await login(data.email, data.password);
      const u = useAuthStore.getState().user;
      router.replace(u?.role === 'client' ? '/client' : '/dashboard');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Login failed');
    }
  };

  const quickLogin = (email: string) => {
    setValue('email', email);
    setValue('password', 'password123');
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7] flex flex-col items-center justify-center p-4">
      {/* Logo */}
      <div className="mb-8 flex flex-col items-center">
        <div className="w-12 h-12 bg-[#0052CC] rounded-lg flex items-center justify-center mb-4 shadow-lg">
          <span className="text-white font-black text-xl">NW</span>
        </div>
        <h1 className="text-2xl font-bold text-[#172B4D]">NodeWave</h1>
        <p className="text-sm text-[#6B778C] mt-1">Project Workspace</p>
      </div>

      {/* Card */}
      <div className="w-full max-w-sm bg-white rounded-lg shadow-md border border-[#DFE1E6] overflow-hidden">
        <div className="px-6 py-8">
          <h2 className="text-lg font-semibold text-[#172B4D] mb-1">Log in to your account</h2>
          <p className="text-sm text-[#6B778C] mb-6">Enter your workspace credentials below</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-[#172B4D] mb-1.5" htmlFor="email">
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@nodewave.dev"
                {...register('email')}
                className={cn(
                  'w-full px-3 py-2 text-sm border rounded text-[#172B4D] placeholder:text-[#97A0AF] outline-none transition-colors',
                  errors.email
                    ? 'border-[#DE350B] focus:border-[#DE350B] bg-[#FFEBE6]'
                    : 'border-[#DFE1E6] focus:border-[#0052CC] focus:ring-1 focus:ring-[#0052CC]'
                )}
              />
              {errors.email && (
                <p className="text-[11px] text-[#DE350B] mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#172B4D]" htmlFor="password">
                  Password
                </label>
                <button type="button" className="text-xs text-[#0052CC] hover:text-[#0065FF]">
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  {...register('password')}
                  className={cn(
                    'w-full px-3 py-2 pr-10 text-sm border rounded text-[#172B4D] placeholder:text-[#97A0AF] outline-none transition-colors',
                    errors.password
                      ? 'border-[#DE350B] bg-[#FFEBE6]'
                      : 'border-[#DFE1E6] focus:border-[#0052CC] focus:ring-1 focus:ring-[#0052CC]'
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#97A0AF] hover:text-[#42526E]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-[11px] text-[#DE350B] mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Error */}
            {error && (
              <div className="bg-[#FFEBE6] border border-[#FFBDAD] rounded p-3 text-xs text-[#BF2600] flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 bg-[#0052CC] text-white text-sm font-medium rounded hover:bg-[#0065FF] disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {isSubmitting ? 'Logging in...' : 'Log in'}
            </button>
          </form>
        </div>

        {/* Quick access */}
        <div className="border-t border-[#DFE1E6] px-6 py-4 bg-[#F4F5F7]">
          <div className="text-[11px] font-semibold text-[#6B778C] uppercase tracking-wider mb-2">
            Quick access (demo)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_LOGINS.map((q) => (
              <button
                key={q.email}
                onClick={() => quickLogin(q.email)}
                type="button"
                className="px-2.5 py-1 text-white text-[11px] font-medium rounded-full transition-opacity hover:opacity-80"
                style={{ backgroundColor: q.color }}
              >
                {q.label}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-[#97A0AF] mt-2">Password: <code className="font-mono">password123</code></p>
        </div>
      </div>

      <p className="text-xs text-[#97A0AF] mt-6">NodeWave Project Workspace · Assessment Build</p>
    </div>
  );
}

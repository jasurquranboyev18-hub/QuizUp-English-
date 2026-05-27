'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Btn, Input } from '@/components/ui';

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authApi.login(form);
      setAuth(data.user, data.accessToken, data.refreshToken);
      toast.success('Welcome back! 🎉');
      router.push('/');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/3 left-1/3 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/3 w-80 h-80 bg-violet-500/8 rounded-full blur-3xl" />
      </div>
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <Link href="/" className="text-2xl font-bold text-gradient">⚡ QuizUp English</Link>
          <p className="text-gray-400 mt-2 text-sm">Welcome back, learner!</p>
        </div>
        <form
          onSubmit={handleSubmit}
          className="bg-[var(--bg2)] border border-[var(--border)] rounded-3xl p-8 space-y-5"
        >
          <Input
            label="Email" type="email" required value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com" autoComplete="email"
          />
          <Input
            label="Password" type="password" required value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="••••••••" autoComplete="current-password"
          />
          <Btn type="submit" loading={loading} className="w-full" size="lg">
            Sign In →
          </Btn>
          <p className="text-center text-sm text-gray-400">
            No account?{' '}
            <Link href="/register" className="text-sky-400 hover:text-sky-300 font-semibold">
              Create one free
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

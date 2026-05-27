'use client';
import React from 'react';
import { clsx } from 'clsx';

// ── Spinner ───────────────────────────────────────────────────────────────────
export function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const s = { sm: 'w-5 h-5 border-2', md: 'w-9 h-9 border-3', lg: 'w-14 h-14 border-4' }[size];
  return (
    <div className={clsx(
      s, 'rounded-full border-[var(--border)] border-t-[var(--brand)] animate-spin',
    )} />
  );
}

// ── Loading screen ────────────────────────────────────────────────────────────
export function LoadingScreen({ text = 'Loading...' }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[240px] gap-4 text-[var(--text2)]">
      <Spinner />
      <span className="text-sm text-gray-400">{text}</span>
    </div>
  );
}

// ── Btn ───────────────────────────────────────────────────────────────────────
interface BtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger' | 'accent';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export function Btn({ variant = 'primary', size = 'md', loading, className, children, disabled, ...rest }: BtnProps) {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all active:scale-[.97] disabled:opacity-50 disabled:cursor-not-allowed';
  const variants = {
    primary: 'bg-[var(--brand)] hover:bg-[var(--brand2)] text-white',
    ghost: 'bg-[var(--bg3)] border border-[var(--border)] text-white hover:border-[var(--brand)] hover:text-[var(--brand)]',
    danger: 'bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20',
    accent: 'bg-[var(--accent)] hover:bg-violet-600 text-white',
  };
  const sizes = { sm: 'px-3 py-1.5 text-sm', md: 'px-5 py-2.5 text-sm', lg: 'px-7 py-3.5 text-base' };

  return (
    <button
      disabled={disabled || loading}
      className={clsx(base, variants[variant], sizes[size], className)}
      {...rest}
    >
      {loading ? <Spinner size="sm" /> : null}
      {children}
    </button>
  );
}

// ── Input ─────────────────────────────────────────────────────────────────────
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}
export function Input({ label, error, className, ...rest }: InputProps) {
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-sm font-semibold text-gray-300">{label}</label>}
      <input
        className={clsx(
          'w-full bg-[var(--bg3)] border border-[var(--border)] rounded-xl px-4 py-3',
          'text-white placeholder-gray-500 outline-none transition-colors',
          'focus:border-[var(--brand)] focus:ring-1 focus:ring-[var(--brand)]/30',
          error && 'border-red-500',
          className,
        )}
        {...rest}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}

// ── Select ────────────────────────────────────────────────────────────────────
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { value: string; label: string }[];
}
export function Select({ label, options, className, ...rest }: SelectProps) {
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-sm font-semibold text-gray-300">{label}</label>}
      <select
        className={clsx(
          'w-full bg-[var(--bg3)] border border-[var(--border)] rounded-xl px-4 py-3',
          'text-white outline-none transition-colors focus:border-[var(--brand)]',
          className,
        )}
        {...rest}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-[var(--bg3)]">{o.label}</option>
        ))}
      </select>
    </div>
  );
}

// ── Card ──────────────────────────────────────────────────────────────────────
export function Card({ children, className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx('bg-[var(--bg2)] border border-[var(--border)] rounded-2xl', className)}
      {...rest}
    >
      {children}
    </div>
  );
}

// ── Badge (status pill) ───────────────────────────────────────────────────────
export function DiffBadge({ diff }: { diff: string }) {
  const map: Record<string, string> = {
    BEGINNER: 'bg-emerald-500/15 text-emerald-400',
    INTERMEDIATE: 'bg-amber-500/15 text-amber-400',
    ADVANCED: 'bg-red-500/15 text-red-400',
  };
  return (
    <span className={clsx('text-xs font-semibold px-2.5 py-0.5 rounded-full', map[diff] || 'bg-gray-500/15 text-gray-400')}>
      {diff}
    </span>
  );
}

// ── Ad Banner placeholder ─────────────────────────────────────────────────────
export function AdBanner({ slot, className, vertical }: { slot: string; className?: string; vertical?: boolean }) {
  // Google AdSense ID ni .env ga qo'ying: NEXT_PUBLIC_ADSENSE_ID=ca-pub-XXXXXXXXXXXXXXXX
  const adsenseId = process.env.NEXT_PUBLIC_ADSENSE_ID;

  if (adsenseId) {
    return (
      <div className={clsx(vertical ? 'min-h-[250px]' : 'min-h-[90px]', className)} data-ad-slot={slot}>
        <ins
          className="adsbygoogle"
          style={{ display: 'block' }}
          data-ad-client={adsenseId}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    );
  }

  // AdSense ulanmagan bo'lsa — bo'sh joy
  return (
    <div
      className={clsx(
        'flex items-center justify-center bg-[var(--bg2)] border border-dashed border-[var(--bg5)]',
        'rounded-xl text-xs text-gray-600 tracking-widest',
        vertical ? 'min-h-[250px]' : 'min-h-[90px]',
        className,
      )}
      data-ad-slot={slot}
    >
      REKLAMA
    </div>
  );
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
export function StatCard({ icon, label, value, color }: {
  icon: string; label: string; value: string | number; color?: string;
}) {
  return (
    <Card className="p-4 text-center">
      <div className="text-2xl mb-1">{icon}</div>
      <div className={clsx('text-2xl font-bold leading-none', color)}>{value}</div>
      <div className="text-xs text-gray-400 mt-1">{label}</div>
    </Card>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────
export function EmptyState({ icon = '📭', title, desc }: { icon?: string; title: string; desc?: string }) {
  return (
    <div className="text-center py-16 text-gray-400">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="font-semibold text-lg text-white mb-1">{title}</h3>
      {desc && <p className="text-sm">{desc}</p>}
    </div>
  );
}

'use client';
import { clsx } from 'clsx';

function Pulse({ className }: { className?: string }) {
  return (
    <div className={clsx('bg-[var(--bg3)] rounded-xl animate-pulse', className)} />
  );
}

export function QuizCardSkeleton() {
  return (
    <div className="bg-[var(--bg2)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
      <Pulse className="w-11 h-11 rounded-xl" />
      <Pulse className="h-5 w-3/4" />
      <Pulse className="h-3 w-full" />
      <Pulse className="h-3 w-2/3" />
      <div className="flex justify-between items-center pt-1">
        <Pulse className="h-5 w-20 rounded-full" />
        <Pulse className="h-4 w-24" />
      </div>
    </div>
  );
}

export function QuizGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <QuizCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function LeaderboardSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3.5 bg-[var(--bg2)] border border-[var(--border)] rounded-2xl">
          <Pulse className="w-10 h-10 rounded-xl flex-shrink-0" />
          <Pulse className="w-10 h-10 rounded-xl flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <Pulse className="h-4 w-1/2" />
            <Pulse className="h-3 w-1/4" />
          </div>
          <Pulse className="h-5 w-12" />
        </div>
      ))}
    </div>
  );
}

export function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="bg-[var(--bg2)] border border-[var(--border)] rounded-2xl p-4 space-y-2 text-center">
          <Pulse className="h-6 w-6 rounded-lg mx-auto" />
          <Pulse className="h-7 w-16 mx-auto" />
          <Pulse className="h-3 w-20 mx-auto" />
        </div>
      ))}
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="bg-[var(--bg2)] border border-[var(--border)] rounded-2xl p-6 space-y-5">
      <div className="flex items-start gap-5">
        <Pulse className="w-20 h-20 rounded-2xl flex-shrink-0" />
        <div className="flex-1 space-y-2 pt-1">
          <Pulse className="h-7 w-40" />
          <Pulse className="h-4 w-52" />
          <Pulse className="h-3 w-36" />
        </div>
        <Pulse className="w-16 h-16 rounded-xl flex-shrink-0" />
      </div>
      <div className="space-y-1.5">
        <div className="flex justify-between">
          <Pulse className="h-3 w-16" />
          <Pulse className="h-3 w-28" />
          <Pulse className="h-3 w-16" />
        </div>
        <Pulse className="h-2.5 w-full rounded-full" />
      </div>
    </div>
  );
}

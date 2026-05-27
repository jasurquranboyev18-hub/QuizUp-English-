'use client';
import { useState, useEffect, useCallback, useRef } from 'react';

interface UseQueryOptions<T> {
  enabled?: boolean;
  refetchInterval?: number;
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
  staleTime?: number;    // ms before data is considered stale
  retries?: number;
}

interface UseQueryResult<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  refetch: () => void;
}

// Simple in-memory cache
const queryCache = new Map<string, { data: any; timestamp: number }>();

export function useQuery<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: UseQueryOptions<T> = {},
): UseQueryResult<T> {
  const {
    enabled = true,
    refetchInterval,
    onSuccess,
    onError,
    staleTime = 30_000,  // 30s default stale time
    retries = 2,
  } = options;

  const [data, setData] = useState<T | null>(() => {
    const cached = queryCache.get(key);
    if (cached && Date.now() - cached.timestamp < staleTime) return cached.data;
    return null;
  });
  const [loading, setLoading] = useState(!data);
  const [error, setError] = useState<Error | null>(null);
  const retryCount = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  const fetch = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError(null);
    try {
      const result = await fetcher();
      setData(result);
      queryCache.set(key, { data: result, timestamp: Date.now() });
      retryCount.current = 0;
      onSuccess?.(result);
    } catch (err: any) {
      const e = err instanceof Error ? err : new Error(err.message || 'Unknown error');
      if (retryCount.current < retries) {
        retryCount.current++;
        setTimeout(() => fetch(), 1000 * retryCount.current);
      } else {
        setError(e);
        onError?.(e);
      }
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled, retries]);

  useEffect(() => {
    // Check cache first
    const cached = queryCache.get(key);
    if (cached && Date.now() - cached.timestamp < staleTime) {
      setData(cached.data);
      setLoading(false);
      return;
    }
    fetch();
  }, [key, enabled]);

  useEffect(() => {
    if (refetchInterval && enabled) {
      intervalRef.current = setInterval(fetch, refetchInterval);
      return () => clearInterval(intervalRef.current);
    }
  }, [refetchInterval, enabled]);

  return { data, loading, error, refetch: fetch };
}

// Invalidate cache entries by key prefix
export function invalidateQuery(keyPrefix: string) {
  for (const key of queryCache.keys()) {
    if (key.startsWith(keyPrefix)) queryCache.delete(key);
  }
}

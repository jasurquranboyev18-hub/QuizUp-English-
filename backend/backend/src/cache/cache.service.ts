import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';

@Injectable()
export class CacheService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(CacheService.name);
  private client: any = null;
  private readonly memCache = new Map<string, { value: string; expiresAt: number }>();

  async onModuleInit() {
    const redisUrl = process.env.REDIS_URL;
    if (redisUrl) {
      try {
        const ioredis = await import('ioredis');
        const Redis = ioredis.default || ioredis;
        this.client = new (Redis as any)(redisUrl, {
          maxRetriesPerRequest: 3,
          lazyConnect: true,
          connectTimeout: 5000,
          commandTimeout: 3000,
        });
        await this.client.connect();
        this.logger.log('Redis connected — using distributed cache');
      } catch (e) {
        this.logger.warn('Redis unavailable — falling back to in-memory cache');
        this.client = null;
      }
    } else {
      this.logger.log('No REDIS_URL — using in-memory cache (not suitable for multiple instances)');
    }

    // Cleanup expired in-memory entries every minute
    setInterval(() => {
      const now = Date.now();
      for (const [key, entry] of this.memCache) {
        if (entry.expiresAt < now) this.memCache.delete(key);
      }
    }, 60_000);
  }

  async onModuleDestroy() {
    if (this.client) await this.client.quit();
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      if (this.client) {
        const val = await this.client.get(key);
        return val ? JSON.parse(val) : null;
      }
      const entry = this.memCache.get(key);
      if (!entry || entry.expiresAt < Date.now()) {
        this.memCache.delete(key);
        return null;
      }
      return JSON.parse(entry.value);
    } catch { return null; }
  }

  async set(key: string, value: any, ttlSeconds = 60): Promise<void> {
    try {
      const serialized = JSON.stringify(value);
      if (this.client) {
        await this.client.setex(key, ttlSeconds, serialized);
      } else {
        this.memCache.set(key, {
          value: serialized,
          expiresAt: Date.now() + ttlSeconds * 1000,
        });
      }
    } catch {}
  }

  async del(key: string): Promise<void> {
    try {
      if (this.client) await this.client.del(key);
      else this.memCache.delete(key);
    } catch {}
  }

  async delPattern(pattern: string): Promise<void> {
    try {
      if (this.client) {
        const keys = await this.client.keys(pattern);
        if (keys.length > 0) await this.client.del(...keys);
      } else {
        const regex = new RegExp(pattern.replace('*', '.*'));
        for (const key of this.memCache.keys()) {
          if (regex.test(key)) this.memCache.delete(key);
        }
      }
    } catch {}
  }

  isRedisConnected(): boolean {
    return this.client?.status === 'ready';
  }

  // ── Cache decorators helper ────────────────────────────────────────────────
  // Alias: cached( = get-or-set pattern with TTL
  async cached<T>(key: string, ttl: number, fn: () => Promise<T>): Promise<T> {
    const hit = await this.get<T>(key);
    if (hit !== null) return hit;
    const result = await fn();
    await this.set(key, result, ttl);
    return result;
  }

  // Shorter alias for readability: cache.cached( key, ttl, fn )
  readonly fetch = this.cached.bind(this);
}

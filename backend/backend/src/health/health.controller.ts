import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DatabaseService } from '../database/database.service';
import { CacheService } from '../cache/cache.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly db: DatabaseService,
    private readonly cache: CacheService,
  ) {}

  @Get()
  async check() {
    const start = Date.now();

    // DB check
    let dbOk = false;
    try {
      await this.db.get('SELECT 1 as ok');
      dbOk = true;
    } catch { dbOk = false; }

    // Redis check
    const redisOk = this.cache.isRedisConnected();

    // Memory
    const mem = process.memoryUsage();
    const memMb = Math.round(mem.heapUsed / 1024 / 1024);

    const status = dbOk ? 'ok' : 'degraded';

    return {
      status,
      version: '3.0.0',
      uptime: Math.round(process.uptime()),
      responseTime: Date.now() - start,
      checks: {
        database: dbOk ? 'ok' : 'error',
        redis: redisOk ? 'ok' : 'not_configured',
        memory: `${memMb}MB`,
      },
      timestamp: new Date().toISOString(),
    };
  }

  @Get('ready')
  async readiness() {
    // Kubernetes readiness probe
    try {
      await this.db.get('SELECT 1');
      return { ready: true };
    } catch {
      return { ready: false };
    }
  }

  @Get('live')
  liveness() {
    // Kubernetes liveness probe
    return { alive: true, pid: process.pid };
  }
}

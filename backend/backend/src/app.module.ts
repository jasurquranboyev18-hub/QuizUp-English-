import { Module } from '@nestjs/common';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD, APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { DatabaseModule } from './database/database.module';
import { CacheModule } from './cache/cache.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { QuizzesModule } from './quizzes/quizzes.module';
import { ResultsModule } from './results/results.module';
import { LeaderboardModule } from './leaderboard/leaderboard.module';
import { AdminModule } from './admin/admin.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { AiModule } from './ai/ai.module';
import { HealthModule } from './health/health.module';
import { ReferralModule } from './referral/referral.module';
import { TournamentModule } from './tournament/tournament.module';
import { PaymentModule } from './payment/payment.module';
import { ParentsModule } from './parents/parents.module';
import { StreakBotModule } from './streak-bot/streak-bot.module';
import { MultiplayerModule } from './multiplayer/multiplayer.module';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

@Module({
  imports: [
    // Rate limiting: 120 req/min globally, stricter on auth routes
    ThrottlerModule.forRoot([
      { name: 'short', ttl: 1000,  limit: 5   },  // 5/sec burst protection
      { name: 'medium',ttl: 10000, limit: 30  },  // 30/10sec
      { name: 'long',  ttl: 60000, limit: 120 },  // 120/min overall
    ]),
    DatabaseModule,
    CacheModule,
    AuthModule,
    UsersModule,
    QuizzesModule,
    ResultsModule,
    LeaderboardModule,
    AdminModule,
    NotificationsModule,
    AnalyticsModule,
    AiModule,
    HealthModule,
    ReferralModule,
    TournamentModule,
    PaymentModule,
    ParentsModule,
    StreakBotModule,
    MultiplayerModule,
  ],
  providers: [
    // Global rate limiting guard
    { provide: APP_GUARD,       useClass: ThrottlerGuard },
    // Global error handling
    { provide: APP_FILTER,      useClass: GlobalExceptionFilter },
    // Request/response logging
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    // Consistent response shape: { success, data, timestamp }
    { provide: APP_INTERCEPTOR, useClass: TransformInterceptor },
  ],
})
export class AppModule {}

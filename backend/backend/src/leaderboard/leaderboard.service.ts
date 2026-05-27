import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CacheService } from '../cache/cache.service';

@Injectable()
export class LeaderboardService {
  constructor(
    private readonly db: DatabaseService,
    private readonly cache: CacheService,
  ) {}

  async getGlobal(limit = 50) {
    return this.cache.cached(`leaderboard:global:${limit}`, 30, async () => {
      const users = await this.db.all(
        `SELECT u.id, u.name, u.level, u.total_score, u.xp, u.streak,
                STRING_AGG(b.icon, ',') as badge_icons
         FROM users u
         LEFT JOIN user_badges ub ON ub.user_id=u.id
         LEFT JOIN badges b ON b.id=ub.badge_id
         WHERE u.is_active=true AND u.total_score>0
         GROUP BY u.id, u.name, u.level, u.total_score, u.xp, u.streak
         ORDER BY u.total_score DESC LIMIT $1`,
        [Math.min(limit, 100)],
      );
      return users.map((u: any, i: number) => ({
        ...u,
        rank: i + 1,
        badge_icons: u.badge_icons ? u.badge_icons.split(',').slice(0, 3) : [],
      }));
    });
  }

  async getDaily(limit = 50) {
    return this.cache.cached(`leaderboard:daily:${limit}`, 20, async () => {
      const rows = await this.db.all(
        `SELECT u.id, u.name, u.level, SUM(r.score) as daily_score
         FROM results r JOIN users u ON u.id=r.user_id
         WHERE r.created_at >= CURRENT_DATE
         GROUP BY u.id, u.name, u.level
         ORDER BY daily_score DESC LIMIT $1`,
        [Math.min(limit, 100)],
      );
      return rows.map((u: any, i: number) => ({ ...u, rank: i + 1 }));
    });
  }

  async getMyRank(userId: string) {
    const user = await this.db.get<any>(`SELECT total_score FROM users WHERE id=$1`, [userId]);
    const score = user ? user.total_score : 0;
    const rankRow = await this.db.get<any>(
      `SELECT COUNT(*) as c FROM users WHERE total_score > $1 AND is_active=true`,
      [score],
    );
    return { rank: (rankRow ? parseInt(rankRow.c) : 0) + 1, total_score: score };
  }

  async invalidateLeaderboard() {
    await this.cache.delPattern('leaderboard:*');
  }
}

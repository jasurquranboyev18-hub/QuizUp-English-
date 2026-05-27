import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from '../database/database.service';
import { CacheService } from '../cache/cache.service';

@Injectable()
export class TournamentService {
  constructor(
    private readonly db: DatabaseService,
    private readonly cache: CacheService,
  ) {}

  async getCurrent() {
    const now = new Date().toISOString();
    const t = await this.db.get<any>(
      `SELECT * FROM tournaments WHERE starts_at<=$1 AND ends_at>=$1 AND status='active' ORDER BY starts_at DESC LIMIT 1`,
      [now],
    );
    if (!t) {
      // Keyingi turnir
      const next = await this.db.get<any>(
        `SELECT * FROM tournaments WHERE starts_at>$1 ORDER BY starts_at ASC LIMIT 1`,
        [now],
      );
      return { current: null, next };
    }
    const leaderboard = await this.getLeaderboard(t.id);
    return { current: t, leaderboard, next: null };
  }

  async getLeaderboard(tournamentId: string) {
    const key = `tournament:lb:${tournamentId}`;
    return this.cache.cached(key, 30, async () =>
      this.db.all(
        `SELECT tr.rank, tr.score, tr.quizzes_done, u.name, u.level
         FROM tournament_results tr JOIN users u ON u.id=tr.user_id
         WHERE tr.tournament_id=$1 ORDER BY tr.score DESC LIMIT 50`,
        [tournamentId],
      ),
    );
  }

  async submitScore(tournamentId: string, userId: string, score: number) {
    const existing = await this.db.get<any>(
      `SELECT id, score FROM tournament_results WHERE tournament_id=$1 AND user_id=$2`,
      [tournamentId, userId],
    );
    if (existing) {
      await this.db.run(
        `UPDATE tournament_results SET score=score+$1, quizzes_done=quizzes_done+1, updated_at=NOW() WHERE id=$2`,
        [score, existing.id],
      );
    } else {
      await this.db.run(
        `INSERT INTO tournament_results(id,tournament_id,user_id,score,quizzes_done) VALUES($1,$2,$3,$4,1)`,
        [uuidv4(), tournamentId, userId, score],
      );
    }
    await this.cache.del(`tournament:lb:${tournamentId}`);
  }

  async getMyRank(tournamentId: string, userId: string) {
    const row = await this.db.get<any>(
      `SELECT score, quizzes_done,
       (SELECT COUNT(*)+1 FROM tournament_results WHERE tournament_id=$1 AND score > tr.score) as rank
       FROM tournament_results tr WHERE tournament_id=$1 AND user_id=$2`,
      [tournamentId, userId],
    );
    return row || { score: 0, quizzes_done: 0, rank: null };
  }

  // Admin: haftalik turnir yaratish
  async createWeekly() {
    const now = new Date();
    // Keyingi juma
    const friday = new Date(now);
    friday.setDate(now.getDate() + ((5 - now.getDay() + 7) % 7 || 7));
    friday.setHours(20, 0, 0, 0);
    // Yakshanba 23:59
    const sunday = new Date(friday);
    sunday.setDate(friday.getDate() + 2);
    sunday.setHours(23, 59, 59, 0);

    const id = uuidv4();
    await this.db.run(
      `INSERT INTO tournaments(id,title,description,starts_at,ends_at,status) VALUES($1,$2,$3,$4,$5,'upcoming')`,
      [id, `Haftalik Turnir — ${friday.toLocaleDateString('uz-UZ')}`, 'Haftalik ingliz tili turniri! Top 3 ga maxsus badge.', friday.toISOString(), sunday.toISOString()],
    );
    return { id, starts_at: friday, ends_at: sunday };
  }

  async getAll() {
    return await this.db.all(`SELECT * FROM tournaments ORDER BY starts_at DESC LIMIT 20`);
  }
}

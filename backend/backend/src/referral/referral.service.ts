import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from '../database/database.service';

const REFERRAL_XP = 100;

function generateCode(name: string): string {
  const base = name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 6) || 'user';
  return base + Math.random().toString(36).slice(2, 5).toUpperCase();
}

@Injectable()
export class ReferralService {
  constructor(private readonly db: DatabaseService) {}

  async getMyCode(userId: string) {
    const user = await this.db.get<any>(`SELECT id, name, referral_code FROM users WHERE id=$1`, [userId]);
    if (!user.referral_code) {
      const code = generateCode(user.name);
      await this.db.run(`UPDATE users SET referral_code=$1 WHERE id=$2`, [code, userId]);
      user.referral_code = code;
    }
    const referrals = await this.db.all(
      `SELECT u.name, r.created_at FROM referrals r
       JOIN users u ON u.id=r.referred_id
       WHERE r.referrer_id=$1 ORDER BY r.created_at DESC`,
      [userId],
    );
    const link = `${process.env.FRONTEND_URL || 'https://quizup.uz'}/register?ref=${user.referral_code}`;
    return { code: user.referral_code, link, referrals, totalEarned: referrals.length * REFERRAL_XP };
  }

  async applyReferral(newUserId: string, code: string) {
    if (!code) return;
    const referrer = await this.db.get<any>(`SELECT id FROM users WHERE referral_code=$1`, [code]);
    if (!referrer || referrer.id === newUserId) return;
    const already = await this.db.get(`SELECT id FROM referrals WHERE referred_id=$1`, [newUserId]);
    if (already) return;
    await this.db.run(
      `INSERT INTO referrals(id,referrer_id,referred_id) VALUES($1,$2,$3) ON CONFLICT DO NOTHING`,
      [uuidv4(), referrer.id, newUserId],
    );
    await this.db.run(`UPDATE users SET xp=xp+$1 WHERE id=$2`, [REFERRAL_XP, referrer.id]);
    await this.db.run(`UPDATE referrals SET xp_awarded=true WHERE referrer_id=$1 AND referred_id=$2`, [referrer.id, newUserId]);
  }

  async getLeaderboard() {
    return await this.db.all(
      `SELECT u.name, COUNT(r.id) as total,
              COUNT(r.id) * $1 as xp_earned
       FROM referrals r JOIN users u ON u.id=r.referrer_id
       GROUP BY u.id, u.name ORDER BY total DESC LIMIT 20`,
      [REFERRAL_XP],
    );
  }
}

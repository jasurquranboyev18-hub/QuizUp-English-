import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class UsersService {
  constructor(private readonly db: DatabaseService) {}

  async getProfile(userId: string) {
    const user = await this.db.get<any>(
      `SELECT id,name,email,phone,role,xp,level,total_score,streak,preferred_language,created_at
       FROM users WHERE id=$1`,
      [userId],
    );
    if (!user) return null;
    const badges = await this.db.all(
      `SELECT b.id,b.name,b.description,b.icon,ub.earned_at
       FROM user_badges ub JOIN badges b ON b.id=ub.badge_id WHERE ub.user_id=$1`,
      [userId],
    );
    return { ...user, badges };
  }

  async updateProfile(userId: string, data: { name?: string; preferred_language?: string }) {
    if (data.name) {
      await this.db.run(`UPDATE users SET name=$1 WHERE id=$2`, [data.name, userId]);
    }
    if (data.preferred_language) {
      await this.db.run(`UPDATE users SET preferred_language=$1 WHERE id=$2`, [data.preferred_language, userId]);
    }
    return this.getProfile(userId);
  }
}

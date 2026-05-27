import { Injectable, BadRequestException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class ParentsService {
  constructor(private readonly db: DatabaseService) {}

  async addChild(parentId: string, childEmail: string) {
    const child = await this.db.get<any>(`SELECT id, name FROM users WHERE email=$1`, [childEmail]);
    if (!child) throw new BadRequestException('Bunday email bilan foydalanuvchi topilmadi');
    if (child.id === parentId) throw new BadRequestException('O\'zingizni farzand sifatida qo\'sha olmaysiz');
    await this.db.run(
      `INSERT INTO parent_children(id,parent_id,child_id) VALUES($1,$2,$3) ON CONFLICT DO NOTHING`,
      [uuidv4(), parentId, child.id],
    );
    return { message: `${child.name} muvaffaqiyatli qo\'shildi` };
  }

  async removeChild(parentId: string, childId: string) {
    await this.db.run(`DELETE FROM parent_children WHERE parent_id=$1 AND child_id=$2`, [parentId, childId]);
    return { message: 'O\'chirildi' };
  }

  async getChildren(parentId: string) {
    const children = await this.db.all<any>(
      `SELECT u.id, u.name, u.email, u.level, u.xp, u.streak, u.total_score, u.last_login
       FROM parent_children pc JOIN users u ON u.id=pc.child_id
       WHERE pc.parent_id=$1`,
      [parentId],
    );

    const result: any[] = [];
    for (const child of children) {
      const stats = await this.db.get<any>(
        `SELECT COUNT(*) as total_quizzes,
                ROUND(AVG(percentage),1) as avg_score,
                SUM(correct_q) as total_correct
         FROM results WHERE user_id=$1`,
        [child.id],
      );
      const recentQuizzes = await this.db.all(
        `SELECT r.percentage, r.created_at, q.title, q.category
         FROM results r JOIN quizzes q ON q.id=r.quiz_id
         WHERE r.user_id=$1 ORDER BY r.created_at DESC LIMIT 5`,
        [child.id],
      );
      const weeklyActivity = await this.db.all(
        `SELECT DATE(created_at) as date, COUNT(*) as count, ROUND(AVG(percentage),1) as avg
         FROM results WHERE user_id=$1 AND created_at >= NOW() - INTERVAL '7 days'
         GROUP BY DATE(created_at) ORDER BY date ASC`,
        [child.id],
      );
      result.push({ ...child, stats, recentQuizzes, weeklyActivity });
    }
    return result;
  }

  async getChildProgress(parentId: string, childId: string) {
    const isParent = await this.db.get(
      `SELECT id FROM parent_children WHERE parent_id=$1 AND child_id=$2`, [parentId, childId],
    );
    if (!isParent) throw new BadRequestException('Ruxsat yo\'q');

    const child = await this.db.get<any>(
      `SELECT id,name,level,xp,streak,total_score FROM users WHERE id=$1`, [childId],
    );
    const monthlyStats = await this.db.all(
      `SELECT DATE_TRUNC('week', created_at) as week,
              COUNT(*) as quizzes, ROUND(AVG(percentage),1) as avg_score
       FROM results WHERE user_id=$1 AND created_at >= NOW() - INTERVAL '30 days'
       GROUP BY DATE_TRUNC('week', created_at) ORDER BY week ASC`,
      [childId],
    );
    const categoryStats = await this.db.all(
      `SELECT q.category, COUNT(*) as count, ROUND(AVG(r.percentage),1) as avg
       FROM results r JOIN quizzes q ON q.id=r.quiz_id
       WHERE r.user_id=$1 GROUP BY q.category`,
      [childId],
    );
    const badges = await this.db.all(
      `SELECT b.name, b.icon, b.description, ub.earned_at
       FROM user_badges ub JOIN badges b ON b.id=ub.badge_id WHERE ub.user_id=$1`,
      [childId],
    );
    return { child, monthlyStats, categoryStats, badges };
  }
}

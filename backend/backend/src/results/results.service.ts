import { Injectable, BadRequestException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from '../database/database.service';
import { CacheService } from '../cache/cache.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';

const LEVEL_XP = [0, 100, 300, 600, 1000, 1500, 2200, 3000, 4000, 5500, 7500];

function calcLevel(xp: number): number {
  let level = 1;
  for (let i = 1; i < LEVEL_XP.length; i++) {
    if (xp >= LEVEL_XP[i]) level = i + 1; else break;
  }
  return level;
}

@Injectable()
export class ResultsService {
  constructor(
    private readonly db: DatabaseService,
    private readonly cache: CacheService,
    private readonly notifications: NotificationsGateway,
  ) {}

  async submitQuiz(
    userId: string,
    dto: { quizId: string; answers: { questionId: string; selected: string }[]; timeTaken?: number },
  ) {
    const quiz = await this.db.get<any>(`SELECT * FROM quizzes WHERE id=$1`, [dto.quizId]);
    if (!quiz) throw new BadRequestException('Quiz not found');

    const allQs = await this.db.all<any>(
      `SELECT id, correct_answer, explanation, text FROM questions WHERE quiz_id=$1`,
      [dto.quizId],
    );
    const qMap = new Map(allQs.map((q) => [q.id, q]));

    let correct = 0;
    const answerDetails: any[] = [];

    for (const ans of dto.answers) {
      const q = qMap.get(ans.questionId);
      if (!q) continue;
      const isCorrect = q.correct_answer.toUpperCase() === (ans.selected || '').toUpperCase();
      if (isCorrect) correct++;
      answerDetails.push({
        questionId: ans.questionId,
        questionText: q.text,
        selected: ans.selected,
        correct: q.correct_answer,
        isCorrect,
        explanation: q.explanation,
      });
    }

    const total = allQs.length;
    const wrong = total - correct;
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
    const score = correct * 10;
    const xpEarned = Math.round(quiz.xp_reward * (percentage / 100));

    const resultId = uuidv4();
    await this.db.run(
      `INSERT INTO results(id,user_id,quiz_id,score,total_q,correct_q,wrong_q,percentage,time_taken,answers)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [resultId, userId, dto.quizId, score, total, correct, wrong, percentage,
       dto.timeTaken || null, JSON.stringify(answerDetails)],
    );

    const user = await this.db.get<any>(
      `SELECT xp, level, total_score, name FROM users WHERE id=$1`, [userId],
    );
    const newXp = (user.xp || 0) + xpEarned;
    const newTotalScore = (user.total_score || 0) + score;
    const newLevel = calcLevel(newXp);
    const levelUp = newLevel > (user.level || 1);

    await this.db.run(
      `UPDATE users SET xp=$1, total_score=$2, level=$3 WHERE id=$4`,
      [newXp, newTotalScore, newLevel, userId],
    );

    const newBadges = await this.checkBadges(userId, newXp, newLevel, newTotalScore);
    await this.cache.delPattern('leaderboard:*');

    if (levelUp) {
      this.notifications.notifyUser(userId, {
        type: 'LEVEL_UP',
        title: 'Daraja ko\'tarildi! ⬆️',
        message: `Tabriklaymiz! Siz ${newLevel}-darajaga yetdingiz!`,
        data: { newLevel },
        createdAt: new Date().toISOString(),
      });
    }
    if (newBadges.length > 0) {
      this.notifications.notifyUser(userId, {
        type: 'NEW_BADGE',
        title: 'Yangi nishon! 🎖',
        message: `Siz quyidagi nishonlarni oldingiz: ${newBadges.join(', ')}`,
        data: { badges: newBadges },
        createdAt: new Date().toISOString(),
      });
    }

    const rankRow = await this.db.get<any>(
      `SELECT COUNT(*) as c FROM users WHERE total_score > $1 AND is_active=true`,
      [newTotalScore],
    );
    const rank = (rankRow ? parseInt(rankRow.c) : 0) + 1;

    if (rank <= 50) {
      this.notifications.broadcastLeaderboardUpdate({ userId, name: user.name, score: newTotalScore, rank });
    }

    const currentLevelXp = LEVEL_XP[newLevel - 1] || 0;
    const nextLevelXp = LEVEL_XP[newLevel] || LEVEL_XP[LEVEL_XP.length - 1];
    const levelProgress = nextLevelXp > currentLevelXp
      ? Math.round(((newXp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100)
      : 100;

    // Tournament score tracking
    const now = new Date().toISOString();
    const activeTournament = await this.db.get<any>(
      `SELECT id FROM tournaments WHERE starts_at<=$1 AND ends_at>=$1 AND status='active'`,
      [now],
    );
    if (activeTournament) {
      const existing = await this.db.get<any>(
        `SELECT id FROM tournament_results WHERE tournament_id=$1 AND user_id=$2`,
        [activeTournament.id, userId],
      );
      if (existing) {
        await this.db.run(
          `UPDATE tournament_results SET score=score+$1, quizzes_done=quizzes_done+1 WHERE id=$2`,
          [score, existing.id],
        );
      } else {
        await this.db.run(
          `INSERT INTO tournament_results(id,tournament_id,user_id,score,quizzes_done) VALUES($1,$2,$3,$4,1)`,
          [uuidv4(), activeTournament.id, userId, score],
        );
      }
    }

    return {
      resultId, score, correct, wrong, total, percentage,
      xpEarned, newXp, newLevel, levelUp, levelProgress,
      rank, newBadges, answers: answerDetails,
    };
  }

  async getUserHistory(userId: string) {
    return await this.db.all(
      `SELECT r.id, r.score, r.correct_q, r.wrong_q, r.total_q, r.percentage,
              r.time_taken, r.created_at,
              q.title as quiz_title, q.category
       FROM results r JOIN quizzes q ON q.id=r.quiz_id
       WHERE r.user_id=$1 ORDER BY r.created_at DESC LIMIT 20`,
      [userId],
    );
  }

  async getUserStats(userId: string) {
    return await this.db.get(
      `SELECT COUNT(*) as total_quizzes,
              ROUND(AVG(percentage),1) as avg_percentage,
              ROUND(AVG(score),1) as avg_score,
              SUM(correct_q) as total_correct,
              SUM(wrong_q) as total_wrong
       FROM results WHERE user_id=$1`,
      [userId],
    );
  }

  private async checkBadges(userId: string, xp: number, level: number, totalScore: number): Promise<string[]> {
    const earned: string[] = [];
    const rc = await this.db.get<any>(`SELECT COUNT(*) as c FROM results WHERE user_id=$1`, [userId]);
    const resultCount = parseInt(rc?.c || '0');
    const checks = [
      { name: 'FIRST_QUIZ', cond: resultCount >= 1 },
      { name: 'SCORE_100',  cond: totalScore >= 100 },
      { name: 'SCORE_500',  cond: totalScore >= 500 },
      { name: 'LEVEL_5',    cond: level >= 5 },
      { name: 'LEVEL_10',   cond: level >= 10 },
    ];
    for (const { name, cond } of checks) {
      if (!cond) continue;
      const badge = await this.db.get<any>(`SELECT id FROM badges WHERE name=$1`, [name]);
      if (!badge) continue;
      const existing = await this.db.get(`SELECT id FROM user_badges WHERE user_id=$1 AND badge_id=$2`, [userId, badge.id]);
      if (!existing) {
        await this.db.run(
          `INSERT INTO user_badges(id,user_id,badge_id) VALUES($1,$2,$3) ON CONFLICT DO NOTHING`,
          [uuidv4(), userId, badge.id],
        );
        earned.push(name);
      }
    }
    return earned;
  }
}

import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly db: DatabaseService) {}

  async getUserAnalytics(userId: string) {
    const dailyActivity = await this.db.all(
      `SELECT DATE(created_at) as date,
              COUNT(*) as quizzes_taken,
              SUM(score) as total_score,
              ROUND(AVG(percentage), 1) as avg_percentage
       FROM results
       WHERE user_id=$1 AND created_at >= NOW() - INTERVAL '30 days'
       GROUP BY DATE(created_at) ORDER BY date ASC`,
      [userId],
    );

    const byCategory = await this.db.all(
      `SELECT q.category,
              COUNT(*) as attempts,
              ROUND(AVG(r.percentage), 1) as avg_percentage,
              MAX(r.percentage) as best_percentage,
              SUM(r.score) as total_score
       FROM results r JOIN quizzes q ON q.id=r.quiz_id
       WHERE r.user_id=$1 GROUP BY q.category`,
      [userId],
    );

    const byDifficulty = await this.db.all(
      `SELECT q.difficulty,
              COUNT(*) as attempts,
              ROUND(AVG(r.percentage), 1) as avg_percentage
       FROM results r JOIN quizzes q ON q.id=r.quiz_id
       WHERE r.user_id=$1 GROUP BY q.difficulty`,
      [userId],
    );

    const recentProgress = await this.db.all(
      `SELECT r.created_at, r.score, r.percentage, r.correct_q, r.total_q,
              q.title as quiz_title, q.category
       FROM results r JOIN quizzes q ON q.id=r.quiz_id
       WHERE r.user_id=$1 ORDER BY r.created_at DESC LIMIT 10`,
      [userId],
    );

    const totals = await this.db.get<any>(
      `SELECT COUNT(*) as total_quizzes,
              SUM(score) as total_score,
              ROUND(AVG(percentage), 1) as avg_percentage,
              SUM(correct_q) as total_correct,
              SUM(wrong_q) as total_wrong,
              SUM(total_q) as total_questions,
              MIN(created_at) as first_quiz,
              MAX(created_at) as last_quiz
       FROM results WHERE user_id=$1`,
      [userId],
    );

    const byTimeOfDay = await this.db.all(
      `SELECT
         CASE
           WHEN EXTRACT(HOUR FROM created_at) BETWEEN 5  AND 11 THEN 'Ertalab'
           WHEN EXTRACT(HOUR FROM created_at) BETWEEN 12 AND 17 THEN 'Kunduz'
           WHEN EXTRACT(HOUR FROM created_at) BETWEEN 18 AND 22 THEN 'Kechqurun'
           ELSE 'Tun'
         END as time_of_day,
         COUNT(*) as attempts,
         ROUND(AVG(percentage), 1) as avg_percentage
       FROM results WHERE user_id=$1
       GROUP BY time_of_day`,
      [userId],
    );

    const weakest = await this.db.all(
      `SELECT q.category, ROUND(AVG(r.percentage), 1) as avg_percentage
       FROM results r JOIN quizzes q ON q.id=r.quiz_id
       WHERE r.user_id=$1
       GROUP BY q.category ORDER BY avg_percentage ASC LIMIT 2`,
      [userId],
    );

    return { totals, dailyActivity, byCategory, byDifficulty, byTimeOfDay, recentProgress, weakest };
  }

  async getPlatformAnalytics() {
    const dailySignups = await this.db.all(
      `SELECT DATE(created_at) as date, COUNT(*) as signups
       FROM users WHERE created_at >= NOW() - INTERVAL '30 days'
       GROUP BY DATE(created_at) ORDER BY date ASC`,
    );

    const dailyQuizzes = await this.db.all(
      `SELECT DATE(created_at) as date, COUNT(*) as attempts, ROUND(AVG(percentage),1) as avg_score
       FROM results WHERE created_at >= NOW() - INTERVAL '30 days'
       GROUP BY DATE(created_at) ORDER BY date ASC`,
    );

    const popularQuizzes = await this.db.all(
      `SELECT q.title, q.category, q.difficulty,
              COUNT(r.id) as attempts,
              ROUND(AVG(r.percentage), 1) as avg_percentage
       FROM quizzes q LEFT JOIN results r ON r.quiz_id=q.id
       WHERE q.is_active=true
       GROUP BY q.id, q.title, q.category, q.difficulty
       ORDER BY attempts DESC LIMIT 10`,
    );

    const userRetention = await this.db.get<any>(
      `SELECT
         COUNT(DISTINCT CASE WHEN streak >= 3  THEN id END) as three_day_streak,
         COUNT(DISTINCT CASE WHEN streak >= 7  THEN id END) as seven_day_streak,
         COUNT(DISTINCT CASE WHEN streak >= 30 THEN id END) as thirty_day_streak,
         COUNT(*) as total_users
       FROM users WHERE is_active=true`,
    );

    const categoryBreakdown = await this.db.all(
      `SELECT q.category, COUNT(*) as attempts, ROUND(AVG(r.percentage),1) as avg_score
       FROM results r JOIN quizzes q ON q.id=r.quiz_id
       GROUP BY q.category ORDER BY attempts DESC`,
    );

    const overview = await this.db.get<any>(
      `SELECT
         (SELECT COUNT(*) FROM users WHERE is_active=true) as active_users,
         (SELECT COUNT(*) FROM users WHERE created_at >= NOW()-INTERVAL '7 days') as new_this_week,
         (SELECT COUNT(*) FROM results WHERE created_at >= NOW()-INTERVAL '7 days') as quizzes_this_week,
         (SELECT COUNT(*) FROM results) as total_attempts,
         (SELECT ROUND(AVG(percentage),1) FROM results) as platform_avg_score`,
    );

    return { overview, dailySignups, dailyQuizzes, popularQuizzes, userRetention, categoryBreakdown };
  }
}

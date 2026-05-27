import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class AdminService {
  constructor(private readonly db: DatabaseService) {}

  async getDashboardStats() {
    const today     = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const weekAgo   = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
    const dayBefore = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);

    const [
      usersRow, activeRow, quizzesRow, resultsRow,
      regToday, regYest, loginToday, loginYest,
      quizToday, quizYest,
      langStats, logins7, regs7, quizzes7, recent,
      avgYest, avgDayBefore,
    ] = await Promise.all([
      this.db.get<any>(`SELECT COUNT(*) as c FROM users`),
      this.db.get<any>(`SELECT COUNT(*) as c FROM users WHERE is_active=true`),
      this.db.get<any>(`SELECT COUNT(*) as c FROM quizzes WHERE is_active=true`),
      this.db.get<any>(`SELECT COUNT(*) as c FROM results`),
      this.db.get<any>(`SELECT COUNT(*) as c FROM users WHERE DATE(created_at)=$1`, [today]),
      this.db.get<any>(`SELECT COUNT(*) as c FROM users WHERE DATE(created_at)=$1`, [yesterday]),
      this.db.get<any>(`SELECT COUNT(*) as c FROM daily_logins WHERE login_date=$1`, [today]),
      this.db.get<any>(`SELECT COUNT(*) as c FROM daily_logins WHERE login_date=$1`, [yesterday]),
      this.db.get<any>(`SELECT COUNT(*) as c FROM results WHERE DATE(created_at)=$1`, [today]),
      this.db.get<any>(`SELECT COUNT(*) as c FROM results WHERE DATE(created_at)=$1`, [yesterday]),
      this.db.all(`SELECT preferred_language as lang, COUNT(*) as count FROM users GROUP BY preferred_language ORDER BY count DESC`),
      this.db.all(`SELECT login_date as date, COUNT(*) as count FROM daily_logins WHERE login_date>=$1 GROUP BY login_date ORDER BY login_date ASC`, [weekAgo]),
      this.db.all(`SELECT DATE(created_at) as date, COUNT(*) as count FROM users WHERE DATE(created_at)>=$1 GROUP BY DATE(created_at) ORDER BY DATE(created_at) ASC`, [weekAgo]),
      this.db.all(`SELECT DATE(created_at) as date, COUNT(*) as count FROM results WHERE DATE(created_at)>=$1 GROUP BY DATE(created_at) ORDER BY DATE(created_at) ASC`, [weekAgo]),
      this.db.all(`SELECT r.score, r.percentage, r.created_at, u.name as user_name, q.title as quiz_title FROM results r JOIN users u ON u.id=r.user_id JOIN quizzes q ON q.id=r.quiz_id ORDER BY r.created_at DESC LIMIT 10`),
      this.db.get<any>(`SELECT AVG(percentage) as a FROM results WHERE DATE(created_at)=$1`, [yesterday]),
      this.db.get<any>(`SELECT AVG(percentage) as a FROM results WHERE DATE(created_at)=$1`, [dayBefore]),
    ]);

    return {
      totalUsers:          parseInt(usersRow?.c  || '0'),
      activeUsers:         parseInt(activeRow?.c || '0'),
      totalQuizzes:        parseInt(quizzesRow?.c || '0'),
      totalResults:        parseInt(resultsRow?.c || '0'),
      registeredToday:     parseInt(regToday?.c  || '0'),
      registeredYesterday: parseInt(regYest?.c   || '0'),
      loggedInToday:       parseInt(loginToday?.c || '0'),
      loggedInYesterday:   parseInt(loginYest?.c  || '0'),
      quizzesToday:        parseInt(quizToday?.c  || '0'),
      quizzesYesterday:    parseInt(quizYest?.c   || '0'),
      languageStats:       langStats,
      dailyLogins7:        logins7,
      dailyRegistrations7: regs7,
      dailyQuizzes7:       quizzes7,
      recentResults:       recent,
      avgScoreYesterday:   Math.round(parseFloat(avgYest?.a || '0')),
      avgScoreDayBefore:   Math.round(parseFloat(avgDayBefore?.a || '0')),
      adminPhone:          '+998 97 977 7981',
    };
  }

  async setUserLanguage(userId: string, lang: string) {
    await this.db.run(`UPDATE users SET preferred_language=$1 WHERE id=$2`, [lang, userId]);
    return { ok: true };
  }

  async listQuizzes() {
    return await this.db.all(
      `SELECT q.*,
       (SELECT COUNT(*) FROM questions WHERE quiz_id=q.id) as question_count,
       (SELECT COUNT(*) FROM results WHERE quiz_id=q.id) as attempt_count
       FROM quizzes q ORDER BY q.created_at DESC`,
    );
  }

  async createQuiz(dto: any) {
    const id = uuidv4();
    await this.db.run(
      `INSERT INTO quizzes(id,title,description,category,difficulty,time_limit,xp_reward,is_daily)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8)`,
      [id, dto.title, dto.description || '', dto.category,
       dto.difficulty || 'BEGINNER', dto.time_limit || 300,
       dto.xp_reward || 20, dto.is_daily || false],
    );
    return await this.db.get(`SELECT * FROM quizzes WHERE id=$1`, [id]);
  }

  async updateQuiz(id: string, dto: any) {
    const q = await this.db.get(`SELECT id FROM quizzes WHERE id=$1`, [id]);
    if (!q) throw new NotFoundException('Quiz not found');
    await this.db.run(
      `UPDATE quizzes SET
       title=COALESCE($1,title), description=COALESCE($2,description),
       category=COALESCE($3,category), difficulty=COALESCE($4,difficulty),
       time_limit=COALESCE($5,time_limit), xp_reward=COALESCE($6,xp_reward),
       is_daily=COALESCE($7,is_daily), is_active=COALESCE($8,is_active) WHERE id=$9`,
      [dto.title, dto.description, dto.category, dto.difficulty,
       dto.time_limit, dto.xp_reward,
       dto.is_daily !== undefined ? dto.is_daily : null,
       dto.is_active !== undefined ? dto.is_active : null, id],
    );
    return await this.db.get(`SELECT * FROM quizzes WHERE id=$1`, [id]);
  }

  async deleteQuiz(id: string) {
    await this.db.run(`UPDATE quizzes SET is_active=false WHERE id=$1`, [id]);
    return { message: 'Quiz archived' };
  }

  async getQuizWithQuestions(quizId: string) {
    const quiz = await this.db.get(`SELECT * FROM quizzes WHERE id=$1`, [quizId]);
    if (!quiz) throw new NotFoundException('Quiz not found');
    const questions = await this.db.all(
      `SELECT * FROM questions WHERE quiz_id=$1 ORDER BY sort_order`, [quizId],
    );
    return { ...quiz, questions };
  }

  async addQuestion(quizId: string, dto: any) {
    const quiz = await this.db.get(`SELECT id FROM quizzes WHERE id=$1`, [quizId]);
    if (!quiz) throw new NotFoundException('Quiz not found');
    if (!dto.text || !dto.option_a || !dto.option_b || !dto.option_c || !dto.option_d || !dto.correct_answer)
      throw new BadRequestException('All question fields required');
    const maxOrder = await this.db.get<any>(
      `SELECT MAX(sort_order) as m FROM questions WHERE quiz_id=$1`, [quizId],
    );
    const id = uuidv4();
    await this.db.run(
      `INSERT INTO questions(id,quiz_id,text,option_a,option_b,option_c,option_d,correct_answer,explanation,sort_order)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [id, quizId, dto.text, dto.option_a, dto.option_b, dto.option_c, dto.option_d,
       dto.correct_answer.toUpperCase(), dto.explanation || '', (maxOrder?.m || 0) + 1],
    );
    return await this.db.get(`SELECT * FROM questions WHERE id=$1`, [id]);
  }

  async updateQuestion(id: string, dto: any) {
    await this.db.run(
      `UPDATE questions SET
       text=COALESCE($1,text), option_a=COALESCE($2,option_a),
       option_b=COALESCE($3,option_b), option_c=COALESCE($4,option_c),
       option_d=COALESCE($5,option_d),
       correct_answer=COALESCE($6,correct_answer),
       explanation=COALESCE($7,explanation) WHERE id=$8`,
      [dto.text, dto.option_a, dto.option_b, dto.option_c, dto.option_d,
       dto.correct_answer ? dto.correct_answer.toUpperCase() : null, dto.explanation, id],
    );
    return await this.db.get(`SELECT * FROM questions WHERE id=$1`, [id]);
  }

  async deleteQuestion(id: string) {
    await this.db.run(`DELETE FROM questions WHERE id=$1`, [id]);
    return { message: 'Question deleted' };
  }

  async listUsers(page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    const users = await this.db.all(
      `SELECT u.id, u.name, u.email, u.phone, u.role, u.xp, u.level, u.total_score,
              u.streak, u.is_active, u.created_at, u.preferred_language,
              u.is_premium, u.premium_until,
              (SELECT COUNT(*) FROM results WHERE user_id=u.id) as quiz_count,
              (SELECT ROUND(AVG(percentage),1) FROM results WHERE user_id=u.id) as avg_score
       FROM users u ORDER BY u.created_at DESC LIMIT $1 OFFSET $2`,
      [limit, offset],
    );
    const total = await this.db.get<any>(`SELECT COUNT(*) as c FROM users`);
    return { users, total: parseInt(total?.c || '0'), page, totalPages: Math.ceil(parseInt(total?.c || '0') / limit) };
  }

  async toggleUser(id: string) {
    const user = await this.db.get<any>(`SELECT id, is_active, role FROM users WHERE id=$1`, [id]);
    if (!user) throw new NotFoundException('User not found');
    if (user.role === 'ADMIN') throw new BadRequestException('Cannot ban admin');
    const newActive = !user.is_active;
    await this.db.run(`UPDATE users SET is_active=$1 WHERE id=$2`, [newActive, id]);
    return { id, is_active: newActive };
  }

  async getUserCertificateData(userId: string) {
    const user = await this.db.get<any>(
      `SELECT u.name, u.level, u.xp, u.total_score, u.streak, u.preferred_language, u.created_at,
              (SELECT COUNT(*) FROM results WHERE user_id=u.id) as quiz_count,
              (SELECT ROUND(AVG(percentage),1) FROM results WHERE user_id=u.id) as avg_score,
              (SELECT COUNT(*) FROM results WHERE user_id=u.id AND percentage>=80) as high_score_count
       FROM users u WHERE u.id=$1`,
      [userId],
    );
    if (!user) throw new NotFoundException('User not found');
    const level = user.level;
    const certLevel = level >= 10 ? 'Advanced' : level >= 5 ? 'Intermediate' : 'Beginner';
    const certColor = level >= 10 ? '#f59e0b' : level >= 5 ? '#0ea5e9' : '#10b981';
    return { ...user, certLevel, certColor, adminPhone: '+998 97 977 7981', avg_score: Math.round(user.avg_score || 0) };
  }

  async trackLogin(userId: string) {
    const today = new Date().toISOString().slice(0, 10);
    await this.db.run(
      `INSERT INTO daily_logins(id,user_id,login_date) VALUES($1,$2,$3) ON CONFLICT DO NOTHING`,
      [uuidv4(), userId, today],
    );
    return { ok: true };
  }
}

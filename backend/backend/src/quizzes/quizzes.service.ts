import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CacheService } from '../cache/cache.service';
import { AiService } from '../ai/ai.service';

@Injectable()
export class QuizzesService {
  constructor(
    private readonly db: DatabaseService,
    private readonly cache: CacheService,
    private readonly ai: AiService,
  ) {}

  async findAll(category?: string, difficulty?: string) {
    const key = `quizzes:list:${category||'all'}:${difficulty||'all'}`;
    return this.cache.cached(key, 300, async () => {
      let sql = `SELECT q.*,
        (SELECT COUNT(*) FROM questions WHERE quiz_id=q.id) as question_count,
        (SELECT COUNT(*) FROM results WHERE quiz_id=q.id) as attempt_count
        FROM quizzes q WHERE q.is_active=true`;
      const params: any[] = [];
      let i = 1;
      if (category && category !== 'ALL') { sql += ` AND q.category=$${i++}`; params.push(category); }
      if (difficulty && difficulty !== 'ALL') { sql += ` AND q.difficulty=$${i++}`; params.push(difficulty); }
      sql += ` ORDER BY q.created_at DESC`;
      return await this.db.all(sql, params);
    });
  }

  async findOne(id: string) {
    const quiz = await this.cache.cached(`quiz:${id}`, 600, async () =>
      this.db.get<any>(`SELECT * FROM quizzes WHERE id=$1 AND is_active=true`, [id]),
    );
    if (!quiz) throw new NotFoundException('Quiz not found');
    const questions = await this.db.all(
      `SELECT id,text,option_a,option_b,option_c,option_d,sort_order
       FROM questions WHERE quiz_id=$1 ORDER BY sort_order`,
      [id],
    );
    return { ...quiz, questions };
  }

  async getDaily() {
    const quiz = await this.cache.cached('quiz:daily', 300, async () =>
      this.db.get<any>(`SELECT * FROM quizzes WHERE is_daily=true AND is_active=true LIMIT 1`),
    );
    if (!quiz) throw new NotFoundException('No daily quiz available');
    const questions = await this.db.all(
      `SELECT id,text,option_a,option_b,option_c,option_d,sort_order
       FROM questions WHERE quiz_id=$1 ORDER BY sort_order`,
      [quiz.id],
    );
    return { ...quiz, questions };
  }

  async checkAnswer(questionId: string, selected: string) {
    const q = await this.db.get<any>(
      `SELECT correct_answer, explanation FROM questions WHERE id=$1`,
      [questionId],
    );
    if (!q) throw new NotFoundException('Question not found');
    const isCorrect = q.correct_answer.toUpperCase() === selected.toUpperCase();
    return { isCorrect, correctAnswer: q.correct_answer, explanation: q.explanation };
  }

  async generateMoreQuestions(quizId: string, count = 5) {
    const quiz = await this.db.get<any>(`SELECT * FROM quizzes WHERE id=$1 AND is_active=true`, [quizId]);
    if (!quiz) throw new NotFoundException('Quiz not found');
    if (!process.env.ANTHROPIC_API_KEY) {
      return { generated: 0, message: 'AI not configured. Add ANTHROPIC_API_KEY.' };
    }
    const result = await this.ai.generateAndSave({
      quizId, topic: quiz.title, category: quiz.category,
      difficulty: quiz.difficulty, count: Math.min(count, 10),
    });
    await this.cache.del(`quiz:${quizId}`);
    return { generated: result.saved, total: result.saved };
  }

  async invalidateCache(quizId?: string) {
    await this.cache.delPattern('quizzes:list:*');
    if (quizId) {
      await this.cache.del(`quiz:${quizId}`);
      await this.cache.del('quiz:daily');
    }
  }
}

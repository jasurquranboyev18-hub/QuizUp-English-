import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { Pool, PoolClient } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private pool: Pool;
  private readonly logger = new Logger(DatabaseService.name);

  async onModuleInit() {
    const connectionString = process.env.DATABASE_URL;

    if (!connectionString) {
      this.logger.error('DATABASE_URL environment variable is not set!');
      this.logger.error('Get a free PostgreSQL from https://neon.tech and set DATABASE_URL');
      process.exit(1);
    }

    this.pool = new Pool({
      connectionString,
      ssl: connectionString.includes('neon.tech') || connectionString.includes('supabase')
        ? { rejectUnauthorized: false }
        : false,
      max: 20,                // max 20 parallel connections
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });

    // Test connection
    try {
      const client = await this.pool.connect();
      await client.query('SELECT 1');
      client.release();
      this.logger.log('✅ PostgreSQL connected successfully');
    } catch (e: any) {
      this.logger.error(`❌ PostgreSQL connection failed: ${e.message}`);
      process.exit(1);
    }

    await this.createTables();
    await this.seedData();
  }

  async onModuleDestroy() {
    await this.pool?.end();
  }

  // ── Low-level helpers ─────────────────────────────────────────────────────

  async run(sql: string, params: any[] = []): Promise<boolean> {
    try {
      await this.pool.query(sql, params);
      return true;
    } catch (e: any) {
      this.logger.error(`SQL error: ${e.message} | SQL: ${sql.slice(0, 120)}`);
      return false;
    }
  }

  async get<T = any>(sql: string, params: any[] = []): Promise<T | null> {
    try {
      const res = await this.pool.query(sql, params);
      return (res.rows[0] as T) ?? null;
    } catch (e: any) {
      this.logger.error(`dbGet error: ${e.message}`);
      return null;
    }
  }

  async all<T = any>(sql: string, params: any[] = []): Promise<T[]> {
    try {
      const res = await this.pool.query(sql, params);
      return res.rows as T[];
    } catch (e: any) {
      this.logger.error(`dbAll error: ${e.message}`);
      return [];
    }
  }

  async transaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const result = await fn(client);
      await client.query('COMMIT');
      return result;
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  }

  // ── Schema ────────────────────────────────────────────────────────────────

  private async createTables() {
    // PostgreSQL da $1, $2 placeholder ishlatiladi (SQL helper metodlarda avtomatik)
    await this.run(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        phone TEXT,
        password TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'USER',
        xp INTEGER NOT NULL DEFAULT 0,
        level INTEGER NOT NULL DEFAULT 1,
        total_score INTEGER NOT NULL DEFAULT 0,
        streak INTEGER NOT NULL DEFAULT 0,
        last_login TIMESTAMPTZ,
        preferred_language TEXT NOT NULL DEFAULT 'en',
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    await this.run(`
      CREATE TABLE IF NOT EXISTS daily_logins (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        login_date DATE NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE(user_id, login_date)
      )
    `);

    await this.run(`
      CREATE TABLE IF NOT EXISTS quizzes (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        category TEXT NOT NULL,
        difficulty TEXT NOT NULL DEFAULT 'BEGINNER',
        time_limit INTEGER,
        is_active BOOLEAN NOT NULL DEFAULT true,
        is_daily BOOLEAN NOT NULL DEFAULT false,
        xp_reward INTEGER NOT NULL DEFAULT 20,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    await this.run(`
      CREATE TABLE IF NOT EXISTS questions (
        id TEXT PRIMARY KEY,
        quiz_id TEXT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
        text TEXT NOT NULL,
        option_a TEXT NOT NULL,
        option_b TEXT NOT NULL,
        option_c TEXT NOT NULL,
        option_d TEXT NOT NULL,
        correct_answer TEXT NOT NULL,
        explanation TEXT,
        sort_order INTEGER NOT NULL DEFAULT 0
      )
    `);

    await this.run(`
      CREATE TABLE IF NOT EXISTS results (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        quiz_id TEXT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
        score INTEGER NOT NULL,
        total_q INTEGER NOT NULL,
        correct_q INTEGER NOT NULL,
        wrong_q INTEGER NOT NULL,
        percentage REAL NOT NULL,
        time_taken INTEGER,
        answers JSONB NOT NULL DEFAULT '[]',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    await this.run(`
      CREATE TABLE IF NOT EXISTS badges (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        description TEXT NOT NULL,
        icon TEXT NOT NULL
      )
    `);

    await this.run(`
      CREATE TABLE IF NOT EXISTS user_badges (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        badge_id TEXT NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
        earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE(user_id, badge_id)
      )
    `);

    await this.run(`
      CREATE TABLE IF NOT EXISTS refresh_tokens (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token TEXT NOT NULL UNIQUE,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        revoked_at TIMESTAMPTZ
      )
    `);

    await this.run(`
      CREATE TABLE IF NOT EXISTS user_sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        ip TEXT,
        user_agent TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    // Indexes
    await this.run(`CREATE INDEX IF NOT EXISTS idx_results_user_date ON results(user_id, created_at DESC)`);
    await this.run(`CREATE INDEX IF NOT EXISTS idx_users_score ON users(total_score DESC)`);
    await this.run(`CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token ON refresh_tokens(token)`);
    await this.run(`CREATE INDEX IF NOT EXISTS idx_results_date ON results(created_at DESC)`);
    await this.run(`CREATE INDEX IF NOT EXISTS idx_daily_logins_date ON daily_logins(login_date)`);
    await this.run(`CREATE INDEX IF NOT EXISTS idx_questions_quiz ON questions(quiz_id, sort_order)`);

    // ── Yangi jadvallar ───────────────────────────────────────────────────────

    // Referal tizimi uchun ustunlar
    await this.run(`ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_code TEXT`);
    await this.run(`ALTER TABLE users ADD COLUMN IF NOT EXISTS referred_by TEXT`);
    await this.run(`ALTER TABLE users ADD COLUMN IF NOT EXISTS telegram_chat_id TEXT`);
    await this.run(`ALTER TABLE users ADD COLUMN IF NOT EXISTS streak_reminder BOOLEAN DEFAULT true`);
    await this.run(`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_premium BOOLEAN DEFAULT false`);
    await this.run(`ALTER TABLE users ADD COLUMN IF NOT EXISTS premium_until TIMESTAMPTZ`);
    await this.run(`ALTER TABLE quizzes ADD COLUMN IF NOT EXISTS language TEXT DEFAULT 'en'`);

    await this.run(`CREATE TABLE IF NOT EXISTS referrals (
      id TEXT PRIMARY KEY,
      referrer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      referred_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      xp_awarded BOOLEAN DEFAULT false,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(referred_id)
    )`);

    await this.run(`CREATE TABLE IF NOT EXISTS tournaments (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      starts_at TIMESTAMPTZ NOT NULL,
      ends_at TIMESTAMPTZ NOT NULL,
      status TEXT NOT NULL DEFAULT 'upcoming',
      prize_1st TEXT DEFAULT '👑 Birinchi orn',
      prize_2nd TEXT DEFAULT '🥈 Ikkinchi orn',
      prize_3rd TEXT DEFAULT '🥉 Uchinchi orn',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`);

    await this.run(`CREATE TABLE IF NOT EXISTS tournament_results (
      id TEXT PRIMARY KEY,
      tournament_id TEXT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      score INTEGER NOT NULL DEFAULT 0,
      quizzes_done INTEGER NOT NULL DEFAULT 0,
      rank INTEGER,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(tournament_id, user_id)
    )`);

    await this.run(`CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      amount INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'UZS',
      provider TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      transaction_id TEXT,
      plan TEXT NOT NULL DEFAULT 'monthly',
      expires_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`);

    await this.run(`CREATE TABLE IF NOT EXISTS parent_children (
      id TEXT PRIMARY KEY,
      parent_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      child_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(parent_id, child_id)
    )`);

    await this.run(`CREATE UNIQUE INDEX IF NOT EXISTS idx_users_referral_code ON users(referral_code) WHERE referral_code IS NOT NULL`);
    await this.run(`CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals(referrer_id)`);
    await this.run(`CREATE INDEX IF NOT EXISTS idx_tournament_results_score ON tournament_results(tournament_id, score DESC)`);
    await this.run(`CREATE INDEX IF NOT EXISTS idx_payments_user ON payments(user_id)`);
    await this.run(`CREATE INDEX IF NOT EXISTS idx_parent_children ON parent_children(parent_id)`);

    this.logger.log('Tables ready');
  }

  // ── Seed ──────────────────────────────────────────────────────────────────

  private async seedData() {
    const badges = [
      ['NEWCOMER',   'Welcome to QuizUp!',        '🌟'],
      ['FIRST_QUIZ', 'Completed first quiz',       '🎯'],
      ['SCORE_100',  'Reached 100 total score',    '💯'],
      ['SCORE_500',  'Reached 500 total score',    '🏆'],
      ['LEVEL_5',    'Reached Level 5',            '⭐'],
      ['LEVEL_10',   'Expert! Level 10',           '👑'],
      ['STREAK_7',   '7-day login streak',         '🔥'],
    ];
    for (const [name, desc, icon] of badges) {
      await this.run(
        `INSERT INTO badges(id,name,description,icon) VALUES($1,$2,$3,$4) ON CONFLICT(name) DO NOTHING`,
        [uuidv4(), name, desc, icon],
      );
    }

    const adminExists = await this.get(`SELECT id FROM users WHERE email=$1`, ['admin@quizup.com']);
    if (!adminExists) {
      const hash = bcrypt.hashSync('Admin@123456', 10);
      await this.run(
        `INSERT INTO users(id,name,email,password,role) VALUES($1,$2,$3,$4,$5)`,
        [uuidv4(), 'Admin', 'admin@quizup.com', hash, 'ADMIN'],
      );
      this.logger.log('Admin created: admin@quizup.com / Admin@123456');
    }

    const count = await this.get<{ c: string }>(`SELECT COUNT(*) as c FROM quizzes`);
    if (!count || parseInt(count.c) === 0) {
      await this.seedQuizzes();
    }
  }

  private async seedQuizzes() {
    const quizzes = [
      {
        title: 'English Grammar Basics', desc: 'Test grammar fundamentals.',
        cat: 'GRAMMAR', diff: 'BEGINNER', time: 300, xp: 20, daily: false,
        questions: [
          { text: 'Which sentence is grammatically correct?', a: "She don't like apples.", b: "She doesn't likes apples.", c: "She doesn't like apples.", d: 'She not like apples.', ans: 'C', exp: '"Doesn\'t" + base verb for 3rd person singular.' },
          { text: 'Choose the correct past tense: "Yesterday I ___ to the store."', a: 'go', b: 'gone', c: 'going', d: 'went', ans: 'D', exp: '"Went" is the simple past of "go".' },
          { text: 'What is the plural of "child"?', a: 'childs', b: 'childes', c: 'children', d: 'childrens', ans: 'C', exp: '"Children" is the irregular plural.' },
          { text: 'Choose the correct article: "___ elephant is a large animal."', a: 'A', b: 'An', c: 'The', d: 'No article', ans: 'B', exp: 'Use "an" before vowel sounds.' },
          { text: 'Which is correct? "If I ___ rich, I would travel."', a: 'am', b: 'was', c: 'were', d: 'be', ans: 'C', exp: 'Second conditional uses "were" for all subjects.' },
          { text: 'Which uses the present perfect correctly?', a: 'I have saw that movie.', b: 'I have seen that movie.', c: 'I have see that movie.', d: 'I seen that movie.', ans: 'B', exp: 'have/has + past participle.' },
          { text: '"She _____ tennis every Saturday." (present simple)', a: 'play', b: 'plays', c: 'is playing', d: 'played', ans: 'B', exp: '3rd person singular adds -s.' },
        ],
      },
      {
        title: 'Vocabulary Builder', desc: 'Expand your English vocabulary.',
        cat: 'VOCABULARY', diff: 'INTERMEDIATE', time: 240, xp: 25, daily: false,
        questions: [
          { text: 'What does "eloquent" mean?', a: 'Angry and loud', b: 'Well-spoken and expressive', c: 'Confused', d: 'Shy and quiet', ans: 'B', exp: '"Eloquent" means fluent or persuasive in speaking.' },
          { text: 'Choose the synonym for "abundant":', a: 'Scarce', b: 'Plentiful', c: 'Tiny', d: 'Empty', ans: 'B', exp: '"Abundant" and "plentiful" both mean large quantities.' },
          { text: 'What is the antonym of "benevolent"?', a: 'Kind', b: 'Generous', c: 'Malevolent', d: 'Charitable', ans: 'C', exp: '"Malevolent" = wishing harm.' },
          { text: 'What does "meticulous" mean?', a: 'Careless', b: 'Very careful and precise', c: 'Fast', d: 'Lazy', ans: 'B', exp: 'Great attention to detail.' },
          { text: '"Ephemeral" most closely means:', a: 'Permanent', b: 'Ancient', c: 'Short-lived', d: 'Enormous', ans: 'C', exp: 'Lasting for a very short time.' },
          { text: 'Closest in meaning to "diligent":', a: 'Lazy', b: 'Hardworking', c: 'Careless', d: 'Reckless', ans: 'B', exp: 'Careful and persistent effort.' },
          { text: 'What does "ambiguous" mean?', a: 'Completely clear', b: 'Open to more than one interpretation', c: 'Totally wrong', d: 'Very simple', ans: 'B', exp: 'Can be understood in multiple ways.' },
        ],
      },
      {
        title: 'Reading Comprehension', desc: 'Practice reading skills.',
        cat: 'READING', diff: 'INTERMEDIATE', time: 420, xp: 30, daily: false,
        questions: [
          { text: '"Despite the heavy rain, the children continued playing." What does "despite" indicate?', a: 'Because of', b: 'In addition to', c: 'Even though', d: 'Instead of', ans: 'C', exp: '"Despite" introduces a contrast.' },
          { text: 'In "The scientist meticulously recorded every observation," what does "meticulously" tell us?', a: 'Worked quickly', b: 'Was careless', c: 'Was very careful', d: 'Worked alone', ans: 'C', exp: 'Great attention to detail.' },
          { text: 'If a passage says "The economy flourished," which is most likely true?', a: 'Economy worsened', b: 'Economy stayed same', c: 'Economy thrived', d: 'Economy collapsed', ans: 'C', exp: '"Flourished" = thrived.' },
          { text: 'A "rhetorical question" is one that:', a: 'Needs a specific answer', b: 'Is asked for effect, not answer', c: 'Is asked by a doctor', d: 'Has many answers', ans: 'B', exp: 'For emphasis, not to get a reply.' },
          { text: 'The word "infer" means to:', a: 'State something directly', b: 'Draw a conclusion from evidence', c: 'Copy an idea', d: 'Describe in detail', ans: 'B', exp: 'Deduce from evidence and reasoning.' },
          { text: '"The protagonist was elated." This means the main character was:', a: 'Sad', b: 'Confused', c: 'Very happy', d: 'Frightened', ans: 'C', exp: '"Elated" = extremely happy.' },
        ],
      },
      {
        title: 'IELTS Basic Preparation', desc: 'Essential IELTS skills.',
        cat: 'IELTS_BASIC', diff: 'ADVANCED', time: 600, xp: 40, daily: true,
        questions: [
          { text: 'In IELTS Writing Task 2, the minimum word count is:', a: '150', b: '200', c: '250', d: '300', ans: 'C', exp: 'Minimum 250 words required.' },
          { text: 'Which uses passive voice correctly?', a: 'Students wrote the exam.', b: 'The exam was written by students.', c: 'The exam writing by students.', d: 'Writing exam by students.', ans: 'B', exp: 'Passive: subject + "to be" + past participle.' },
          { text: 'Most academic word: "The results ___ that climate is changing."', a: 'show', b: 'demonstrate', c: 'prove', d: 'say', ans: 'B', exp: '"Demonstrate" is most formal/academic.' },
          { text: '"Despite ___ hard, she failed." — correct form:', a: 'study', b: 'studied', c: 'studying', d: 'to study', ans: 'C', exp: 'After prepositions, use gerund (-ing).' },
          { text: 'Best IELTS Listening strategy before audio plays:', a: 'Write full sentences', b: 'Close eyes', c: 'Read questions carefully', d: 'Never guess', ans: 'C', exp: 'Read questions first to focus on key info.' },
          { text: '"However" in academic writing is used to:', a: 'Add information', b: 'Show contrast', c: 'Give an example', d: 'Show cause and effect', ans: 'B', exp: '"However" introduces a contrasting idea.' },
          { text: 'Correct IELTS formal email opening:', a: 'Hey John,', b: "What's up John,", c: 'Dear Mr. Johnson,', d: 'Yo John!', ans: 'C', exp: 'Formal letters: "Dear Mr./Ms. [Surname],"' },
          { text: '"To what extent do you agree?" requires you to:', a: 'Only agree', b: 'Only disagree', c: 'State degree of agreement with reasons', d: 'Describe topic only', ans: 'C', exp: 'State HOW MUCH you agree with arguments.' },
        ],
      },
    ];

    for (const q of quizzes) {
      const qid = uuidv4();
      await this.run(
        `INSERT INTO quizzes(id,title,description,category,difficulty,time_limit,xp_reward,is_daily) VALUES($1,$2,$3,$4,$5,$6,$7,$8)`,
        [qid, q.title, q.desc, q.cat, q.diff, q.time, q.xp, q.daily],
      );
      for (let i = 0; i < q.questions.length; i++) {
        const question = q.questions[i];
        await this.run(
          `INSERT INTO questions(id,quiz_id,text,option_a,option_b,option_c,option_d,correct_answer,explanation,sort_order) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
          [uuidv4(), qid, question.text, question.a, question.b, question.c, question.d, question.ans, question.exp, i],
        );
      }
    }
    this.logger.log('Sample quizzes seeded (4 quizzes, 28 questions)');
  }
}

import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class TelegramChannelService {
  private readonly logger = new Logger(TelegramChannelService.name);
  private readonly botToken = process.env.TELEGRAM_BOT_TOKEN || '';
  private readonly channelId = process.env.TELEGRAM_CHANNEL_ID || ''; // @QuizUpUZ yoki -100xxxxxxxxxx

  constructor(private readonly db: DatabaseService) {}

  // Har kuni ertalab 09:00 da — kunlik savol
  async sendDailyQuestion() {
    if (!this.botToken || !this.channelId) return;

    const q = await this.db.get<any>(
      `SELECT q.text, q.option_a, q.option_b, q.option_c, q.option_d, q.correct_answer, q.explanation
       FROM questions q
       JOIN quizzes qz ON qz.id=q.quiz_id
       WHERE qz.is_active=true
       ORDER BY RANDOM() LIMIT 1`,
    );
    if (!q) return;

    const opts = ['A', 'B', 'C', 'D'];
    const options = [q.option_a, q.option_b, q.option_c, q.option_d];

    const text = `🧠 *Kunlik savol*

${q.text}

${opts.map((o, i) => `${o}) ${options[i]}`).join('\n')}

_Javobni bilasizmi? Pastdagi spoilerni bosing!_`;

    const spoiler = `✅ *To'g'ri javob: ${q.correct_answer}) ${options[opts.indexOf(q.correct_answer)]}*\n\n💡 ${q.explanation || ''}\n\n📚 Ko'proq mashq qiling: [QuizUp English](https://quizup.uz)`;

    await this.send(text);
    // 30 soniyadan keyin javobni yubor
    setTimeout(() => this.send(spoiler), 30000);

    this.logger.log('Daily question sent to Telegram channel');
  }

  // Haftalik statistika — yakshanba kechqurun
  async sendWeeklyStats() {
    if (!this.botToken || !this.channelId) return;

    const stats = await this.db.get<any>(
      `SELECT
        (SELECT COUNT(*) FROM users WHERE created_at >= NOW()-INTERVAL '7 days') as new_users,
        (SELECT COUNT(*) FROM results WHERE created_at >= NOW()-INTERVAL '7 days') as total_quizzes,
        (SELECT COUNT(*) FROM users WHERE is_active=true) as total_users,
        (SELECT ROUND(AVG(percentage),1) FROM results WHERE created_at >= NOW()-INTERVAL '7 days') as avg_score`,
    );

    const topUser = await this.db.get<any>(
      `SELECT u.name, SUM(r.score) as weekly_score
       FROM results r JOIN users u ON u.id=r.user_id
       WHERE r.created_at >= NOW()-INTERVAL '7 days'
       GROUP BY u.id, u.name ORDER BY weekly_score DESC LIMIT 1`,
    );

    const text = `📊 *Haftalik statistika*

👥 Yangi foydalanuvchilar: *${stats?.new_users || 0}*
📝 Yechildi quizlar: *${stats?.total_quizzes || 0}*
🎯 O'rtacha ball: *${stats?.avg_score || 0}%*
👤 Jami foydalanuvchilar: *${stats?.total_users || 0}*

${topUser ? `🏆 Hafta chempioni: *${topUser.name}* (${topUser.weekly_score} ball)` : ''}

📚 Siz ham boshlang: [quizup.uz](https://quizup.uz)
📞 Admin: @quranboyev_08`;

    await this.send(text);
    this.logger.log('Weekly stats sent to Telegram channel');
  }

  // Yangi foydalanuvchi yozilganda — guruhga xabar
  async sendWelcomeNotification(userName: string) {
    if (!this.botToken || !this.channelId) return;
    const total = await this.db.get<any>(`SELECT COUNT(*) as c FROM users WHERE is_active=true`);
    const text = `🎉 *${userName}* QuizUp ga qo'shildi!\n\nJami: *${total?.c || 0}* ta o'quvchi\n\n[Siz ham qo'shiling →](https://quizup.uz/register)`;
    await this.send(text);
  }

  // Turnir boshlanish xabari
  async sendTournamentStart(tournamentTitle: string, endsAt: string) {
    if (!this.botToken || !this.channelId) return;
    const endDate = new Date(endsAt).toLocaleDateString('uz-UZ', { weekday: 'long', hour: '2-digit', minute: '2-digit' });
    const text = `🏆 *Haftalik turnir boshlandi!*

📌 ${tournamentTitle}
⏱ Tugash vaqti: *${endDate}*

🥇 Birinchi o'rin — maxsus badge va 500 XP
🥈 Ikkinchi o'rin — 300 XP
🥉 Uchinchi o'rin — 200 XP

Hoziroq qatnashing: [quizup.uz/tournament](https://quizup.uz/tournament)`;
    await this.send(text);
  }

  // Leaderboard o'zgarsa top 3 ni e'lon qilish
  async sendLeaderboardUpdate() {
    if (!this.botToken || !this.channelId) return;
    const top3 = await this.db.all(
      `SELECT name, total_score, level FROM users
       WHERE is_active=true AND total_score>0
       ORDER BY total_score DESC LIMIT 3`,
    );
    if (top3.length < 3) return;
    const medals = ['🥇', '🥈', '🥉'];
    const text = `🏆 *Joriy reyting:*\n\n${top3.map((u: any, i: number) => `${medals[i]} ${u.name} — ${u.total_score} ball (Lv.${u.level})`).join('\n')}\n\n[To'liq reyting →](https://quizup.uz/leaderboard)`;
    await this.send(text);
  }

  private async send(text: string) {
    if (!this.botToken || !this.channelId) return;
    try {
      const res = await fetch(`https://api.telegram.org/bot${this.botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: this.channelId,
          text,
          parse_mode: 'Markdown',
          disable_web_page_preview: false,
        }),
      });
      if (!res.ok) {
        const err = await res.text();
        this.logger.error(`Telegram API error: ${err}`);
      }
    } catch (e: any) {
      this.logger.error(`Telegram send failed: ${e.message}`);
    }
  }
}

import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class StreakBotService {
  private readonly logger = new Logger(StreakBotService.name);
  private readonly botToken = process.env.TELEGRAM_BOT_TOKEN;
  private readonly botUsername = process.env.TELEGRAM_BOT_USERNAME || 'QuizUpBot';

  constructor(private readonly db: DatabaseService) {}

  // Foydalanuvchi Telegram chatId ni saqlash
  async saveChatId(userId: string, chatId: string) {
    await this.db.run(`UPDATE users SET telegram_chat_id=$1 WHERE id=$2`, [chatId, userId]);
    return { message: 'Telegram ulandi! Endi streak eslatmalari olasiz 🔥' };
  }

  async setReminder(userId: string, enabled: boolean) {
    await this.db.run(`UPDATE users SET streak_reminder=$1 WHERE id=$2`, [enabled, userId]);
    return { enabled };
  }

  // Har kecha 20:00 da ishga tushadi (cron job orqali)
  async sendStreakReminders() {
    if (!this.botToken) {
      this.logger.warn('TELEGRAM_BOT_TOKEN not set — streak reminders disabled');
      return { sent: 0, skipped: 'no bot token' };
    }

    // Bugun kirmagan va streak_reminder=true bo'lgan userlar
    const users = await this.db.all<any>(`
      SELECT u.id, u.name, u.streak, u.telegram_chat_id
      FROM users u
      WHERE u.telegram_chat_id IS NOT NULL
        AND u.streak_reminder = true
        AND u.is_active = true
        AND u.id NOT IN (
          SELECT user_id FROM daily_logins WHERE login_date = CURRENT_DATE
        )
      LIMIT 500
    `);

    let sent = 0;
    for (const user of users) {
      try {
        await this.sendMessage(user.telegram_chat_id, this.buildMessage(user));
        sent++;
        await new Promise(r => setTimeout(r, 50)); // rate limit
      } catch (e: any) {
        this.logger.warn(`Failed to send to ${user.telegram_chat_id}: ${e.message}`);
      }
    }

    this.logger.log(`Streak reminders sent: ${sent}/${users.length}`);
    return { sent, total: users.length };
  }

  private buildMessage(user: any): string {
    const streak = user.streak;
    const emoji = streak >= 30 ? '🏆' : streak >= 14 ? '🔥' : streak >= 7 ? '⚡' : '📚';
    return `${emoji} Salom, ${user.name}!

Bugun hali QuizUp ga kirmadingiz.

🔥 Hozirgi seriangiz: *${streak} kun*
${streak > 0 ? `Bugun kirmasangiz, ${streak} kunlik seriyangiz uziladi!` : 'Yangi seriya boshlang!'}

👉 [Hozir o'ynash](https://quizup.uz)

_Eslatmani o'chirish: /stop_`;
  }

  private async sendMessage(chatId: string, text: string) {
    const url = `https://api.telegram.org/bot${this.botToken}/sendMessage`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'Markdown', disable_web_page_preview: false }),
    });
    if (!res.ok) throw new Error(`Telegram API: ${res.status}`);
    return res.json();
  }

  getBotLink() {
    return {
      bot: `https://t.me/${this.botUsername}`,
      instructions: 'Botga /start yuboring, keyin profilingizdan Telegram ulanishni tasdiqlang',
    };
  }
}

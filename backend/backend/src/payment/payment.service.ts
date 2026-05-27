import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from '../database/database.service';

export const PLANS = {
  monthly:  { price: 9900,   days: 30,  label: 'Oylik — 9,900 so\'m' },
  quarterly:{ price: 24900,  days: 90,  label: '3 oylik — 24,900 so\'m' },
  yearly:   { price: 79900,  days: 365, label: 'Yillik — 79,900 so\'m' },
};

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(private readonly db: DatabaseService) {}

  getPlans() { return PLANS; }

  // Payme — to'lov linki yaratish
  async createPaymeLink(userId: string, plan: string) {
    const p = PLANS[plan];
    if (!p) throw new BadRequestException('Noto\'g\'ri plan');

    const paymentId = uuidv4();
    await this.db.run(
      `INSERT INTO payments(id,user_id,amount,currency,provider,status,plan) VALUES($1,$2,$3,'UZS','payme','pending',$4)`,
      [paymentId, userId, p.price, plan],
    );

    // Payme merchant ID ni .env ga qo'ying: PAYME_MERCHANT_ID
    const merchantId = process.env.PAYME_MERCHANT_ID || 'YOUR_MERCHANT_ID';
    const amount = p.price * 100; // tiyin
    const callbackUrl = `${process.env.BACKEND_URL || 'https://api.quizup.uz'}/payment/payme/callback`;
    const link = `https://checkout.paycom.uz/${Buffer.from(JSON.stringify({
      m: merchantId,
      ac: { payment_id: paymentId },
      a: amount,
      l: 'uz',
      c: callbackUrl,
    })).toString('base64')}`;

    return { paymentId, link, amount: p.price, plan: p.label };
  }

  // Click — to'lov linki yaratish
  async createClickLink(userId: string, plan: string) {
    const p = PLANS[plan];
    if (!p) throw new BadRequestException('Noto\'g\'ri plan');

    const paymentId = uuidv4();
    await this.db.run(
      `INSERT INTO payments(id,user_id,amount,currency,provider,status,plan) VALUES($1,$2,$3,'UZS','click','pending',$4)`,
      [paymentId, userId, p.price, plan],
    );

    const serviceId = process.env.CLICK_SERVICE_ID || 'YOUR_SERVICE_ID';
    const merchantId = process.env.CLICK_MERCHANT_ID || 'YOUR_MERCHANT_ID';
    const link = `https://my.click.uz/services/pay?service_id=${serviceId}&merchant_id=${merchantId}&amount=${p.price}&transaction_param=${paymentId}&return_url=${process.env.FRONTEND_URL || 'https://quizup.uz'}/premium/success`;

    return { paymentId, link, amount: p.price, plan: p.label };
  }

  // To'lov muvaffaqiyatli bo'lganda premium berish
  async activatePremium(paymentId: string, transactionId: string) {
    const payment = await this.db.get<any>(`SELECT * FROM payments WHERE id=$1`, [paymentId]);
    if (!payment || payment.status === 'paid') return;

    const plan = PLANS[payment.plan];
    if (!plan) return;

    const expiresAt = new Date(Date.now() + plan.days * 86400000).toISOString();

    await this.db.run(
      `UPDATE payments SET status='paid', transaction_id=$1, expires_at=$2 WHERE id=$3`,
      [transactionId, expiresAt, paymentId],
    );
    await this.db.run(
      `UPDATE users SET is_premium=true, premium_until=$1 WHERE id=$2`,
      [expiresAt, payment.user_id],
    );

    this.logger.log(`Premium activated: user=${payment.user_id} plan=${payment.plan} until=${expiresAt}`);
    return { success: true, expiresAt };
  }

  async getStatus(userId: string) {
    const user = await this.db.get<any>(
      `SELECT is_premium, premium_until FROM users WHERE id=$1`, [userId],
    );
    const isPremium = user?.is_premium && new Date(user.premium_until) > new Date();
    const history = await this.db.all(
      `SELECT id, amount, provider, status, plan, created_at, expires_at FROM payments WHERE user_id=$1 ORDER BY created_at DESC LIMIT 10`,
      [userId],
    );
    return { isPremium, premiumUntil: user?.premium_until, history };
  }

  // Payme callback
  async handlePaymeCallback(body: any) {
    const { method, params } = body;
    if (method === 'PerformTransaction') {
      const paymentId = params?.account?.payment_id;
      if (paymentId) {
        await this.activatePremium(paymentId, params.id);
      }
      return { result: { transaction: params.id, perform_time: Date.now(), state: 2 } };
    }
    return { result: {} };
  }

  // Click callback
  async handleClickCallback(body: any) {
    const { payment_status, merchant_trans_id, click_trans_id } = body;
    if (payment_status === 2) {
      await this.activatePremium(merchant_trans_id, String(click_trans_id));
    }
    return { error: 0, error_note: 'Success' };
  }
}

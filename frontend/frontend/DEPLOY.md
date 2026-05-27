# QuizUp English — Deploy qo'llanmasi

## 1. Neon.tech — Bepul PostgreSQL

1. https://neon.tech ga kiring, GitHub bilan ro'yxatdan o'ting
2. "New Project" → nomi: quizup
3. Connection string ni nusxalang (postgresql://...)
4. .env ga qo'shing: DATABASE_URL=postgresql://...

## 2. Upstash — Bepul Redis

1. https://upstash.com ga kiring
2. "Create Database" → Region: Frankfurt
3. "Redis URL" ni nusxalang
4. .env ga qo'shing: REDIS_URL=redis://...

## 3. Backend — Fly.io deploy

```bash
# Fly CLI o'rnatish
curl -L https://fly.io/install.sh | sh

# Login
fly auth login

# Backend papkasiga o'ting
cd backend

# Birinchi marta
fly launch --name quizup-backend --region fra

# Secrets (muhim!)
fly secrets set DATABASE_URL="postgresql://..."
fly secrets set REDIS_URL="redis://..."
fly secrets set JWT_SECRET="kamida-32-belgili-tasodifiy-string"
fly secrets set FRONTEND_URL="https://quizup.uz"
fly secrets set BACKEND_URL="https://quizup-backend.fly.dev"
fly secrets set NODE_ENV="production"

# Ixtiyoriy
fly secrets set ANTHROPIC_API_KEY="sk-ant-..."
fly secrets set TELEGRAM_BOT_TOKEN="1234567890:AAF..."
fly secrets set TELEGRAM_CHANNEL_ID="@QuizUpEnglishUZ"
fly secrets set PAYME_MERCHANT_ID="your_id"
fly secrets set CLICK_SERVICE_ID="your_id"

# Deploy
fly deploy

# URL: https://quizup-backend.fly.dev
```

## 4. Frontend — Vercel deploy

```bash
# Vercel CLI o'rnatish
npm install -g vercel

# Frontend papkasiga o'ting
cd frontend

# Login
vercel login

# .env.local yarating
echo "NEXT_PUBLIC_API_URL=https://quizup-backend.fly.dev/api/v1" > .env.local
echo "NEXT_PUBLIC_SITE_URL=https://quizup.uz" >> .env.local

# Deploy
vercel --prod

# Yoki GitHub ga push qilib Vercel dashboard dan ulang
```

## 5. Cloudflare — Bepul CDN va DNS

1. https://cloudflare.com ga kiring
2. Domain qo'shing (domen sotib oling: co.uz ~50,000 so'm/yil)
3. DNS records:
   - A record: @ → Vercel IP (76.76.19.61)
   - CNAME: api → quizup-backend.fly.dev
4. SSL/TLS: Full (strict)
5. Caching rules: Cache Everything

## 6. Google Search Console

1. https://search.google.com/search-console ga kiring
2. Property qo'shing: https://quizup.uz
3. HTML tag usulini tanlang
4. Verification code ni GOOGLE_SITE_VERIFICATION ga qo'shing
5. sitemap.xml ni submit qiling: https://quizup.uz/sitemap.xml

## 7. Telegram Bot yaratish (streak reminder)

1. @BotFather ga /newbot yuboring
2. Nom: QuizUp English Bot
3. Username: QuizUpEnglishBot
4. Token ni oling → TELEGRAM_BOT_TOKEN

## 8. Telegram Kanal

1. Kanal yarating: @QuizUpEnglishUZ
2. Botni admin qiling
3. TELEGRAM_CHANNEL_ID=@QuizUpEnglishUZ

## 9. Cron joblar (avtomatik)

Fly.io cron uchun fly.toml ga qo'shing:

```toml
[processes]
  app = "node dist/main"
  cron = "node dist/cron"
```

Yoki tashqi cron servis: https://cron-job.org (bepul)
- Kunlik 09:00: POST https://quizup-backend.fly.dev/api/v1/streak-bot/send-daily-question
- Kechqurun 20:00: POST https://quizup-backend.fly.dev/api/v1/streak-bot/send-reminders
- Yakshanba 18:00: POST https://quizup-backend.fly.dev/api/v1/streak-bot/send-weekly-stats

## 10. Google AdSense

1. https://adsense.google.com ga kiring
2. Saytingizni qo'shing
3. Tasdiqlash uchun kuting (1-14 kun)
4. Client ID: ca-pub-XXXXXXXXXXXXXXXX
5. .env ga: NEXT_PUBLIC_ADSENSE_ID=ca-pub-XXXXXXXXXXXXXXXX

## Xarajatlar

| Servis | Narx |
|--------|------|
| Neon.tech (PostgreSQL) | BEPUL |
| Upstash (Redis) | BEPUL |
| Fly.io (Backend) | BEPUL |
| Vercel (Frontend) | BEPUL |
| Cloudflare (CDN) | BEPUL |
| co.uz domain | ~50,000 so'm/yil |
| **Jami** | **~50,000 so'm/yil** |

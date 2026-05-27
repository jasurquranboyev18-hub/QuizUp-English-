# ⚡ QuizUp English

**Ingliz tili o'rganish uchun to'liq gamification platformasi**

O'zbekiston uchun yaratilgan — 10 tilda interfeys, Payme/Click to'lov, IELTS quizlar, multiplayer va AI savol generatsiyasi.

---

## 📋 Texnik stack

| Qism | Texnologiya |
|------|------------|
| Frontend | Next.js 15, TypeScript, Tailwind, Zustand |
| Backend | NestJS 11, TypeScript, PostgreSQL, Redis |
| Auth | JWT access (15 min) + Refresh token (30 kun) |
| Cache | Redis (Upstash bepul) — 29 joyda |
| AI | Claude API (Anthropic) |
| Deploy | Vercel + Fly.io (ikkalasi bepul) |
| CDN | Cloudflare (bepul) |
| Tests | Jest — 26 backend + 28 frontend = 54 ta |

---

## 🚀 Ishga tushirish

### Talablar
- Node.js 20+
- npm 10+
- PostgreSQL (Neon.tech bepul: https://neon.tech)

---

### Backend

```bash
cd backend
npm install
cp .env.example .env
# .env ni to'ldiring (DATABASE_URL va JWT_SECRET majburiy)
npm run start:dev
```

Backend: http://localhost:4000
Swagger: http://localhost:4000/api/docs

---

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
# .env.local ga NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1 qo'shing
npm run dev
```

Frontend: http://localhost:3000

---

### Testlar

```bash
# Backend (26 ta test)
cd backend && npm test

# Frontend (28 ta test)
cd frontend && npm test
```

---

## 👤 Admin kirish

```
Email:  admin@quizup.com
Parol:  Admin@123456
URL:    http://localhost:3000/admin
```

---

## 🔑 .env — to'liq ro'yxat

### Backend `.env`

```env
# MAJBURIY
DATABASE_URL=postgresql://user:pass@host/db?sslmode=require
JWT_SECRET=kamida_32_belgili_maxfiy_kalit_bu_yerga

# SERVER
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:4000

# IXTIYORIY — Upstash bepul Redis
REDIS_URL=redis://default:password@host:port

# IXTIYORIY — AI savol generatsiya
ANTHROPIC_API_KEY=sk-ant-api03-...

# IXTIYORIY — To'lov tizimlari
PAYME_MERCHANT_ID=your_merchant_id
PAYME_SECRET_KEY=your_secret_key
CLICK_SERVICE_ID=your_service_id
CLICK_MERCHANT_ID=your_merchant_id

# IXTIYORIY — Telegram bot
TELEGRAM_BOT_TOKEN=1234567890:AAF...
TELEGRAM_BOT_USERNAME=QuizUpEnglishBot
TELEGRAM_CHANNEL_ID=@QuizUpEnglishUZ
```

### Frontend `.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# IXTIYORIY
NEXT_PUBLIC_ADSENSE_ID=ca-pub-XXXXXXXXXXXXXXXX
GOOGLE_SITE_VERIFICATION=verification_code
```

---

## 🌐 Deploy (bepul)

### Backend → Fly.io

```bash
curl -L https://fly.io/install.sh | sh
fly auth login

cd backend
fly launch --name quizup-backend --region fra

fly secrets set DATABASE_URL="postgresql://..."
fly secrets set JWT_SECRET="min_32_chars_here"
fly secrets set FRONTEND_URL="https://quizup.uz"
fly secrets set NODE_ENV="production"

fly deploy
# URL: https://quizup-backend.fly.dev
```

### Frontend → Vercel

```bash
npm install -g vercel
cd frontend
echo "NEXT_PUBLIC_API_URL=https://quizup-backend.fly.dev/api/v1" > .env.local
vercel --prod
# URL: https://quizup.vercel.app
```

### Cloudflare DNS (bepul CDN + SSL)

```
A     @    →  76.76.19.61       (Vercel IP)
CNAME api  →  quizup-backend.fly.dev
```

### Cron joblar (cron-job.org bepul)

```
Har kuni 09:00 → POST https://api.quizup.uz/api/v1/streak-bot/send-daily-question
Har kuni 20:00 → POST https://api.quizup.uz/api/v1/streak-bot/send-reminders
Yakshanba 18:00 → POST https://api.quizup.uz/api/v1/streak-bot/send-weekly-stats
```

---

## 📊 API (asosiy endpointlar)

```
POST  /auth/register           Ro'yxatdan o'tish
POST  /auth/login              Kirish
POST  /auth/refresh            Token yangilash
GET   /auth/me                 Profil

GET   /quizzes                 Barcha quizlar
GET   /quizzes/daily           Kunlik quiz
GET   /quizzes/:id             Quiz + savollar
POST  /quizzes/check-answer    Javob tekshirish
POST  /quizzes/:id/generate-more  AI savol qo'shish

POST  /results/submit          Natija yuborish
GET   /results/history         Tarix
GET   /results/stats           Statistika

GET   /leaderboard/global      Reyting
GET   /leaderboard/my-rank     Mening o'rnim

GET   /tournament/current      Joriy turnir
POST  /multiplayer/create      Xona yaratish
POST  /multiplayer/join/:code  Xonaga kirish

GET   /referral/my-code        Referal link
GET   /payment/plans           Premium planlar
POST  /payment/payme/:plan     Payme to'lov
POST  /payment/click/:plan     Click to'lov

GET   /admin/stats             Dashboard
GET   /admin/users             Foydalanuvchilar
GET   /admin/quizzes           Quizlar boshqaruvi

GET   /health                  Server holati
```

---

## 🎯 Funksiyalar

- ✅ **10 ta til** — UZ, RU, EN, FR, DE, TR, KO, ES, KK, AR (+ RTL arab)
- ✅ **XP + Level + Badge** — har quiz uchun
- ✅ **Leaderboard** — global, kunlik, WebSocket real-time
- ✅ **Haftalik turnir** — juma-yakshanba
- ✅ **Multiplayer** — 6 belgili kod, 2-8 o'yinchi
- ✅ **AI savollar** — Claude API
- ✅ **Premium** — Payme/Click, 3 ta plan
- ✅ **Referal** — +100 XP har do'st uchun
- ✅ **Ota-ona paneli** — farzand progressi
- ✅ **Telegram bot** — streak eslatma + kanal postlar
- ✅ **Sertifikat** — daraja bo'yicha (Beginner/Intermediate/Advanced)
- ✅ **SEO** — sitemap, robots, OpenGraph, JSON-LD, blog
- ✅ **PWA** — telefonga o'rnatish
- ✅ **Admin panel** — statistika, til reytingi, kunlik kirish grafigi

---

## 💰 Xarajat

| Xizmat | Narx |
|--------|------|
| Neon.tech PostgreSQL | BEPUL |
| Upstash Redis | BEPUL |
| Fly.io Backend | BEPUL |
| Vercel Frontend | BEPUL |
| Cloudflare CDN | BEPUL |
| .uz domen | ~50,000 so'm/yil |
| **Jami** | **~50,000 so'm/yil** |

---

## 📞 Aloqa

- **Telegram:** @quranboyev_08
- **Telefon:** +998 97 977 7981
- **Admin:** Jasur Quranboyev

© 2026 QuizUp English. Barcha huquqlar himoyalangan.

'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useI18n, LANGUAGES, type Locale } from '@/store/i18nStore';
import { Btn, Input } from '@/components/ui';

export default function RegisterPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const { setLocale, t } = useI18n();

  // Step 1 = til tanlash, Step 2 = ma'lumot kiritish
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedLang, setSelectedLang] = useState<Locale | null>(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);

  const strength = form.password.length >= 12 ? 4 : form.password.length >= 8 ? 3 : form.password.length >= 5 ? 2 : form.password.length > 0 ? 1 : 0;
  const strengthColor = form.password.length >= 12 ? '#10b981' : form.password.length >= 8 ? '#f59e0b' : '#ef4444';
  const strengthLabel = ['', 'Zaif', 'O\'rta', 'Yaxshi', 'Kuchli'];

  function handleLangSelect(code: Locale) {
    setSelectedLang(code);
  }

  async function handleLangConfirm() {
    if (!selectedLang) return;
    await setLocale(selectedLang);
    setStep(2);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password.length < 8) { toast.error(t('auth.passwordMin') || 'Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      const { data } = await authApi.register({
        name: form.name, email: form.email, password: form.password,
        phone: form.phone || undefined,
      });
      setAuth(data.user, data.accessToken, data.refreshToken);
      toast.success('🎉 ' + (t('auth.welcomeMsg') || 'Account created! Welcome!'));
      router.push('/');
    } catch (err: any) {
      toast.error(err.response?.data?.message || t('auth.registerFailed') || 'Registration failed');
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8">
      {/* Background glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-sky-500/8 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="text-2xl font-bold text-gradient">⚡ QuizUp English</Link>
          <p className="text-gray-400 mt-2 text-sm">
            {step === 1 ? 'Choose your language to get started' : t('auth.registerSub') || 'Join thousands of English learners'}
          </p>
        </div>

        {/* Step indicators */}
        <div className="flex items-center gap-3 mb-6 px-2">
          <div className="flex items-center gap-2 flex-1">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${step >= 1 ? 'bg-sky-500 text-white' : 'bg-[var(--bg3)] text-gray-500'}`}>
              {step > 1 ? '✓' : '1'}
            </div>
            <span className={`text-xs font-medium ${step === 1 ? 'text-sky-400' : 'text-gray-400'}`}>Til tanlash</span>
          </div>
          <div className={`h-px flex-1 transition-all ${step >= 2 ? 'bg-sky-500' : 'bg-[var(--bg4)]'}`} />
          <div className="flex items-center gap-2 flex-1">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${step >= 2 ? 'bg-sky-500 text-white' : 'bg-[var(--bg3)] text-gray-500'}`}>
              2
            </div>
            <span className={`text-xs font-medium ${step === 2 ? 'text-sky-400' : 'text-gray-400'}`}>
              {t('auth.registerTitle') || 'Hisob yaratish'}
            </span>
          </div>
        </div>

        {/* ── STEP 1: TIL TANLASH ── */}
        {step === 1 && (
          <div className="bg-[var(--bg2)] border border-[var(--border)] rounded-3xl p-6 space-y-4">
            <div className="text-center mb-2">
              <div className="text-3xl mb-2">🌍</div>
              <h2 className="text-lg font-bold">Interfeysni tilini tanlang</h2>
              <p className="text-gray-400 text-xs mt-1">Siz uchun qulay tilda murojat qilamiz</p>
            </div>

            {/* Til tugmalari — chuntir grid */}
            <div className="grid grid-cols-3 gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => handleLangSelect(lang.code)}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border-2 transition-all hover:scale-[1.03] active:scale-[.97] ${
                    selectedLang === lang.code
                      ? 'border-sky-500 bg-sky-500/12 shadow-[0_0_16px_rgba(14,165,233,0.2)]'
                      : 'border-transparent bg-[var(--bg3)] hover:border-[var(--bg5)]'
                  }`}
                >
                  <span className="text-2xl leading-none">{lang.flag}</span>
                  <span className={`text-xs font-semibold leading-tight text-center ${selectedLang === lang.code ? 'text-sky-400' : 'text-gray-300'}`}>
                    {lang.label}
                  </span>
                  {selectedLang === lang.code && (
                    <span className="text-sky-400 text-xs leading-none">✓</span>
                  )}
                </button>
              ))}
            </div>

            <Btn
              onClick={handleLangConfirm}
              disabled={!selectedLang}
              className="w-full"
              size="lg"
            >
              Davom etish →
            </Btn>

            <p className="text-center text-xs text-gray-500">
              Keyinchalik sozlamalardan o'zgartirishingiz mumkin
            </p>
          </div>
        )}

        {/* ── STEP 2: RO'YXATDAN O'TISH ── */}
        {step === 2 && (
          <form
            onSubmit={handleSubmit}
            className="bg-[var(--bg2)] border border-[var(--border)] rounded-3xl p-8 space-y-5"
          >
            {/* Tanlangan til ko'rsatkichi */}
            {selectedLang && (() => {
              const lang = LANGUAGES.find(l => l.code === selectedLang);
              return lang ? (
                <div className="flex items-center gap-2 px-3 py-2 bg-sky-500/8 border border-sky-500/20 rounded-xl">
                  <span className="text-lg">{lang.flag}</span>
                  <span className="text-xs text-sky-400 font-medium">{lang.label} tili tanlandi</span>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="ml-auto text-xs text-gray-500 hover:text-sky-400 transition-colors"
                  >
                    O'zgartirish
                  </button>
                </div>
              ) : null;
            })()}

            <Input
              label={t('auth.name') || 'To\'liq ism'}
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Alisher Nazarov"
              autoComplete="name"
            />
            <Input
              label={t('auth.email') || 'Elektron pochta'}
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              autoComplete="email"
            />
            <Input
              label={t('auth.phone') || 'Telefon (ixtiyoriy)'}
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+998 90 123 45 67"
            />
            <div>
              <Input
                label={t('auth.password') || 'Parol'}
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Min. 8 belgi"
                autoComplete="new-password"
              />
              {form.password.length > 0 && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className="h-1 flex-1 rounded-full transition-all duration-300"
                        style={{ background: i <= strength ? strengthColor : 'var(--bg4)' }}
                      />
                    ))}
                  </div>
                  <p className="text-xs" style={{ color: strengthColor }}>
                    {strengthLabel[strength]}
                  </p>
                </div>
              )}
            </div>

            <Btn type="submit" loading={loading} className="w-full" size="lg">
              {t('auth.register') || 'Hisob yaratish →'}
            </Btn>

            <p className="text-center text-sm text-gray-400">
              {t('auth.hasAccount') || 'Hisobingiz bormi?'}{' '}
              <Link href="/login" className="text-sky-400 hover:text-sky-300 font-semibold">
                {t('auth.signIn') || 'Kiring'}
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

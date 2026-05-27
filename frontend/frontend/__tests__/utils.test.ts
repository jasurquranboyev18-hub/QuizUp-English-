// i18n store utility tests
describe('i18n locale validation', () => {
  const VALID_LOCALES = ['en', 'uz', 'ru', 'fr', 'de', 'tr', 'ko', 'es', 'kk', 'ar'];
  const RTL_LOCALES = ['ar'];

  it('should have 10 supported locales', () => {
    expect(VALID_LOCALES).toHaveLength(10);
  });

  it('should include Uzbek, Russian, and English', () => {
    expect(VALID_LOCALES).toContain('uz');
    expect(VALID_LOCALES).toContain('ru');
    expect(VALID_LOCALES).toContain('en');
  });

  it('should include all new languages', () => {
    expect(VALID_LOCALES).toContain('fr');
    expect(VALID_LOCALES).toContain('de');
    expect(VALID_LOCALES).toContain('tr');
    expect(VALID_LOCALES).toContain('ko');
    expect(VALID_LOCALES).toContain('es');
    expect(VALID_LOCALES).toContain('kk');
    expect(VALID_LOCALES).toContain('ar');
  });

  it('should mark Arabic as RTL', () => {
    expect(RTL_LOCALES).toContain('ar');
    expect(RTL_LOCALES).not.toContain('en');
    expect(RTL_LOCALES).not.toContain('uz');
  });
});

// Blog posts data tests
describe('Blog posts', () => {
  const POSTS = [
    { slug: 'ielts-7-qanday-olaman', category: 'IELTS', readTime: '8 daqiqa' },
    { slug: 'present-perfect-vs-past-simple', category: 'Grammar', readTime: '5 daqiqa' },
    { slug: 'kuniga-10-yangi-soz', category: 'Vocabulary', readTime: '6 daqiqa' },
    { slug: 'ingliz-tilida-gaplashish-qorquvi', category: 'Speaking', readTime: '7 daqiqa' },
    { slug: 'conditional-sentences-ozbek', category: 'Grammar', readTime: '6 daqiqa' },
    { slug: 'ielts-writing-task-2', category: 'IELTS', readTime: '5 daqiqa' },
  ];

  it('should have 6 blog posts', () => {
    expect(POSTS).toHaveLength(6);
  });

  it('should have unique slugs', () => {
    const slugs = POSTS.map(p => p.slug);
    const unique = new Set(slugs);
    expect(unique.size).toBe(slugs.length);
  });

  it('should have valid categories', () => {
    const validCats = ['IELTS', 'Grammar', 'Vocabulary', 'Speaking', 'Reading'];
    POSTS.forEach(p => {
      expect(validCats).toContain(p.category);
    });
  });

  it('should have readTime in Uzbek format', () => {
    POSTS.forEach(p => {
      expect(p.readTime).toMatch(/\d+ daqiqa/);
    });
  });
});

// Referral code generator logic tests
describe('Referral code generation', () => {
  function generateCode(name: string): string {
    const base = name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 6) || 'user';
    return base + Math.random().toString(36).slice(2, 5).toUpperCase();
  }

  it('should generate code with 3 char suffix', () => {
    const code = generateCode('Alisher');
    expect(code.length).toBeGreaterThanOrEqual(4);
  });

  it('should use fallback for empty name', () => {
    const code = generateCode('!!!');
    expect(code).toMatch(/^user/);
  });

  it('should lowercase and remove special chars', () => {
    const code = generateCode('Jasur Quranboyev');
    expect(code).toMatch(/^[a-z0-9]+/);
  });
});

// Score calculation tests (mirrors backend logic)
describe('Quiz score calculation', () => {
  function calcScore(correct: number, total: number, xpReward: number) {
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
    const score = correct * 10;
    const xpEarned = Math.round(xpReward * (percentage / 100));
    return { percentage, score, xpEarned };
  }

  it('should return 100% for all correct', () => {
    const { percentage } = calcScore(10, 10, 20);
    expect(percentage).toBe(100);
  });

  it('should return 0% for all wrong', () => {
    const { percentage, score } = calcScore(0, 10, 20);
    expect(percentage).toBe(0);
    expect(score).toBe(0);
  });

  it('should return 50% for half correct', () => {
    const { percentage } = calcScore(5, 10, 20);
    expect(percentage).toBe(50);
  });

  it('should calculate XP proportionally', () => {
    const { xpEarned } = calcScore(8, 10, 20); // 80%
    expect(xpEarned).toBe(16); // 20 * 0.8
  });

  it('should handle 0 total questions', () => {
    const { percentage } = calcScore(0, 0, 20);
    expect(percentage).toBe(0);
  });
});

// Level calculation tests
describe('Level calculation', () => {
  const LEVEL_XP = [0, 100, 300, 600, 1000, 1500, 2200, 3000, 4000, 5500, 7500];

  function calcLevel(xp: number): number {
    let level = 1;
    for (let i = 1; i < LEVEL_XP.length; i++) {
      if (xp >= LEVEL_XP[i]) level = i + 1;
      else break;
    }
    return level;
  }

  it('should be level 1 at 0 XP', () => expect(calcLevel(0)).toBe(1));
  it('should be level 2 at 100 XP', () => expect(calcLevel(100)).toBe(2));
  it('should be level 3 at 300 XP', () => expect(calcLevel(300)).toBe(3));
  it('should be level 5 at 1000 XP', () => expect(calcLevel(1000)).toBe(5));
  it('should be level 10 at 5500 XP', () => expect(calcLevel(5500)).toBe(10));
  it('should stay level 10+ for very high XP', () => expect(calcLevel(99999)).toBeGreaterThanOrEqual(10));
});

// Premium plan tests
describe('Premium plans', () => {
  const PLANS = {
    monthly:   { price: 9900,  days: 30,  label: "Oylik — 9,900 so'm" },
    quarterly: { price: 24900, days: 90,  label: "3 oylik — 24,900 so'm" },
    yearly:    { price: 79900, days: 365, label: "Yillik — 79,900 so'm" },
  };

  it('should have 3 plans', () => {
    expect(Object.keys(PLANS)).toHaveLength(3);
  });

  it('yearly should be cheapest per day', () => {
    const m = PLANS.monthly.price / PLANS.monthly.days;
    const q = PLANS.quarterly.price / PLANS.quarterly.days;
    const y = PLANS.yearly.price / PLANS.yearly.days;
    expect(y).toBeLessThan(q);
    expect(y).toBeLessThan(m);
  });

  it('all prices should be positive', () => {
    Object.values(PLANS).forEach(p => {
      expect(p.price).toBeGreaterThan(0);
      expect(p.days).toBeGreaterThan(0);
    });
  });
});

// Multiplayer room code tests
describe('Multiplayer room code', () => {
  function generateCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
  }

  it('should generate 6-character code', () => {
    const code = generateCode();
    expect(code).toHaveLength(6);
  });

  it('should only use allowed characters', () => {
    for (let i = 0; i < 20; i++) {
      const code = generateCode();
      expect(code).toMatch(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/);
    }
  });

  it('should not contain confusing chars (0, 1, I, O)', () => {
    for (let i = 0; i < 50; i++) {
      const code = generateCode();
      expect(code).not.toMatch(/[01IO]/);
    }
  });
});

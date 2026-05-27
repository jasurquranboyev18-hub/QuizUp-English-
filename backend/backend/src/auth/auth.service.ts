import { Injectable, UnauthorizedException, ConflictException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from '../database/database.service';
import { CacheService } from '../cache/cache.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

const REFRESH_TOKEN_DAYS = 30;

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly db: DatabaseService,
    private readonly jwt: JwtService,
    private readonly cache: CacheService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.db.get(`SELECT id FROM users WHERE email=$1`, [dto.email]);
    if (existing) throw new ConflictException('Email already registered');

    if (dto.phone) {
      const phoneExists = await this.db.get(`SELECT id FROM users WHERE phone=$1`, [dto.phone]);
      if (phoneExists) throw new ConflictException('Phone already registered');
    }

    const hash = bcrypt.hashSync(dto.password, 12);
    const id = uuidv4();

    await this.db.run(
      `INSERT INTO users(id,name,email,phone,password,last_login) VALUES($1,$2,$3,$4,$5,NOW())`,
      [id, dto.name, dto.email, dto.phone || null, hash],
    );

    await this.awardBadge(id, 'NEWCOMER');
    const user = await this.safeUser(id);
    const tokens = await this.generateTokens(user);
    return { user, ...tokens };
  }

  async login(dto: LoginDto, ip?: string, userAgent?: string) {
    const user = await this.db.get<any>(`SELECT * FROM users WHERE email=$1`, [dto.email]);

    if (!user || !user.is_active) {
      bcrypt.compareSync('dummy', '$2a$12$dummyhashtopreventtimingattacks000000000000');
      throw new UnauthorizedException('Invalid credentials');
    }

    const valid = bcrypt.compareSync(dto.password, user.password);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    const newStreak = this.calculateStreak(user.streak, user.last_login);
    await this.db.run(`UPDATE users SET last_login=NOW(), streak=$1 WHERE id=$2`, [newStreak, user.id]);

    if (newStreak >= 7) await this.awardBadge(user.id, 'STREAK_7');

    if (ip || userAgent) {
      await this.db.run(
        `INSERT INTO user_sessions(id,user_id,ip,user_agent) VALUES($1,$2,$3,$4)
         ON CONFLICT DO NOTHING`,
        [uuidv4(), user.id, ip || null, userAgent || null],
      );
    }

    // Track daily login
    const today = new Date().toISOString().slice(0, 10);
    await this.db.run(
      `INSERT INTO daily_logins(id,user_id,login_date) VALUES($1,$2,$3) ON CONFLICT DO NOTHING`,
      [uuidv4(), user.id, today],
    );

    const safeUser = await this.safeUser(user.id);
    const tokens = await this.generateTokens(safeUser);
    return { user: safeUser, ...tokens };
  }

  async refresh(token: string) {
    const stored = await this.db.get<any>(
      `SELECT * FROM refresh_tokens WHERE token=$1 AND revoked_at IS NULL AND expires_at > NOW()`,
      [token],
    );
    if (!stored) throw new UnauthorizedException('Invalid or expired refresh token');

    const user = await this.db.get<any>(`SELECT * FROM users WHERE id=$1 AND is_active=true`, [stored.user_id]);
    if (!user) throw new UnauthorizedException('User not found');

    await this.db.run(`UPDATE refresh_tokens SET revoked_at=NOW() WHERE id=$1`, [stored.id]);

    const safeUser = await this.safeUser(user.id);
    const tokens = await this.generateTokens(safeUser);
    return { user: safeUser, ...tokens };
  }

  async logout(userId: string, refreshToken?: string) {
    if (refreshToken) {
      await this.db.run(`UPDATE refresh_tokens SET revoked_at=NOW() WHERE token=$1`, [refreshToken]);
    } else {
      await this.db.run(`UPDATE refresh_tokens SET revoked_at=NOW() WHERE user_id=$1 AND revoked_at IS NULL`, [userId]);
    }
    await this.cache.del(`user:${userId}`);
    return { message: 'Logged out successfully' };
  }

  async validateUser(id: string) {
    return this.cache.cached(`user:${id}`, 60, () =>
      this.db.get<any>(
        `SELECT id,name,email,phone,role,xp,level,total_score,streak,is_active,preferred_language FROM users WHERE id=$1 AND is_active=true`,
        [id],
      ),
    );
  }

  private async safeUser(id: string) {
    return await this.db.get<any>(
      `SELECT id,name,email,phone,role,xp,level,total_score,streak,preferred_language,created_at FROM users WHERE id=$1`,
      [id],
    );
  }

  private async generateTokens(user: any) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = this.jwt.sign(payload, { expiresIn: '15m' });
    const refreshToken = uuidv4();
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_DAYS * 86400000);

    await this.db.run(
      `INSERT INTO refresh_tokens(id,user_id,token,expires_at) VALUES($1,$2,$3,$4)`,
      [uuidv4(), user.id, refreshToken, expiresAt.toISOString()],
    );

    return { accessToken, refreshToken };
  }

  private calculateStreak(currentStreak: number, lastLogin: string | null): number {
    if (!lastLogin) return 1;
    const last = new Date(lastLogin);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - last.getTime()) / 86400000);
    if (diffDays === 0) return currentStreak;
    if (diffDays === 1) return currentStreak + 1;
    return 1;
  }

  private async awardBadge(userId: string, badgeName: string) {
    const badge = await this.db.get<any>(`SELECT id FROM badges WHERE name=$1`, [badgeName]);
    if (!badge) return;
    await this.db.run(
      `INSERT INTO user_badges(id,user_id,badge_id) VALUES($1,$2,$3) ON CONFLICT DO NOTHING`,
      [uuidv4(), userId, badge.id],
    );
  }

  async refreshTokens(refreshToken: string) {
    return this.refresh(refreshToken);
  }

  async getMe(userId: string) {
    return this.validateUser(userId);
  }
}

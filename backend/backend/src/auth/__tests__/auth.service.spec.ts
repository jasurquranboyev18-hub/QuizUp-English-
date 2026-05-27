import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '../auth.service';
import { DatabaseService } from '../../database/database.service';
import { JwtService } from '@nestjs/jwt';
import { CacheService } from '../../cache/cache.service';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';

const mockDb = { get: jest.fn(), run: jest.fn(), all: jest.fn() };
const mockJwt = { sign: jest.fn(() => 'mock-token') };
const mockCache = { cached: jest.fn(), del: jest.fn() };

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: DatabaseService, useValue: mockDb },
        { provide: JwtService, useValue: mockJwt },
        { provide: CacheService, useValue: mockCache },
      ],
    }).compile();
    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should throw ConflictException if email exists', async () => {
      mockDb.get.mockResolvedValueOnce({ id: 'existing-id' });
      await expect(
        service.register({ name: 'Test', email: 'test@test.com', password: 'Pass1234!' }),
      ).rejects.toThrow(ConflictException);
    });

    it('should create user and return tokens', async () => {
      const profile = { id: 'uid1', name: 'Test', email: 'test@test.com', role: 'USER' };
      // call order: email check, phone skip, (run insert), badge.get, (run badge), safeUser, (run refresh_token)
      mockDb.get
        .mockResolvedValueOnce(null)    // 1: email not found
        .mockResolvedValueOnce(null)    // 2: badge 'NEWCOMER' not found (no insert)
        .mockResolvedValueOnce(profile); // 3: safeUser
      mockDb.run.mockResolvedValue(true);

      const result = await service.register({
        name: 'Test', email: 'test@test.com', password: 'Pass1234!',
      });

      expect(result).toHaveProperty('accessToken', 'mock-token');
      expect(result).toHaveProperty('refreshToken');
      expect(result.user).toMatchObject({ id: 'uid1', name: 'Test' });
    });
  });

  describe('login', () => {
    it('should throw UnauthorizedException for unknown email', async () => {
      mockDb.get.mockResolvedValueOnce(null);
      await expect(
        service.login({ email: 'no@no.com', password: 'Pass1234!' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for inactive user', async () => {
      mockDb.get.mockResolvedValueOnce({ id: '1', password: 'x', is_active: false });
      await expect(
        service.login({ email: 'test@test.com', password: 'Pass1234!' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for wrong password', async () => {
      const hash = bcrypt.hashSync('correct-pass', 10);
      mockDb.get.mockResolvedValueOnce({ id: '1', password: hash, is_active: true, streak: 0, last_login: null });
      await expect(
        service.login({ email: 'test@test.com', password: 'wrong-pass' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should return tokens for valid credentials', async () => {
      const hash = bcrypt.hashSync('Pass1234!', 10);
      const profile = { id: '1', name: 'Test', email: 'test@test.com', role: 'USER' };
      mockDb.get
        .mockResolvedValueOnce({ id: '1', password: hash, is_active: true, streak: 3, last_login: null }) // login user
        .mockResolvedValueOnce(profile); // safeUser
      mockDb.run.mockResolvedValue(true);

      const result = await service.login({ email: 'test@test.com', password: 'Pass1234!' });
      expect(result).toHaveProperty('accessToken', 'mock-token');
      expect(result.user).toMatchObject({ id: '1' });
    });
  });

  describe('calculateStreak', () => {
    it('should return 1 for first login (no previous)', () => {
      const result = (service as any).calculateStreak(0, null);
      expect(result).toBe(1);
    });

    it('should increment streak for consecutive day', () => {
      const yesterday = new Date(Date.now() - 86400000).toISOString();
      const result = (service as any).calculateStreak(5, yesterday);
      expect(result).toBe(6);
    });

    it('should keep streak if same day login', () => {
      const now = new Date().toISOString();
      const result = (service as any).calculateStreak(5, now);
      expect(result).toBe(5);
    });

    it('should reset streak if more than 1 day missed', () => {
      const twoDaysAgo = new Date(Date.now() - 2 * 86400000).toISOString();
      const result = (service as any).calculateStreak(10, twoDaysAgo);
      expect(result).toBe(1);
    });
  });
});

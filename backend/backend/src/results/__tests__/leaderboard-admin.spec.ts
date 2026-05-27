import { Test, TestingModule } from '@nestjs/testing';
import { LeaderboardService } from '../../leaderboard/leaderboard.service';
import { DatabaseService } from '../../database/database.service';
import { CacheService } from '../../cache/cache.service';
import { AdminService } from '../../admin/admin.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';

const mockDb = { get: jest.fn(), run: jest.fn(), all: jest.fn() };
const mockCache = { cached: jest.fn(), del: jest.fn(), delPattern: jest.fn() };

// ── LeaderboardService ───────────────────────────────────────────────────────
describe('LeaderboardService', () => {
  let service: LeaderboardService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LeaderboardService,
        { provide: DatabaseService, useValue: mockDb },
        { provide: CacheService, useValue: mockCache },
      ],
    }).compile();
    service = module.get<LeaderboardService>(LeaderboardService);
    jest.clearAllMocks();
  });

  it('should return global leaderboard from cache', async () => {
    const mockUsers = [
      { id: '1', name: 'A', total_score: 1000, level: 5, badge_icons: '🏆,🔥' },
      { id: '2', name: 'B', total_score: 800, level: 4, badge_icons: null },
    ];
    mockCache.cached.mockResolvedValue(mockUsers);

    const result = await service.getGlobal(10);
    expect(result).toEqual(mockUsers);
  });

  it('should return user rank', async () => {
    mockDb.get
      .mockResolvedValueOnce({ total_score: 500 })
      .mockResolvedValueOnce({ c: '4' });

    const result = await service.getMyRank('user1');
    expect(result.rank).toBe(5);
    expect(result.total_score).toBe(500);
  });
});

// ── AdminService ─────────────────────────────────────────────────────────────
describe('AdminService', () => {
  let service: AdminService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminService,
        { provide: DatabaseService, useValue: mockDb },
      ],
    }).compile();
    service = module.get<AdminService>(AdminService);
    jest.clearAllMocks();
  });

  describe('toggleUser', () => {
    it('should throw NotFoundException for non-existent user', async () => {
      mockDb.get.mockResolvedValue(null);
      await expect(service.toggleUser('bad-id')).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException for admin user', async () => {
      mockDb.get.mockResolvedValue({ id: '1', is_active: true, role: 'ADMIN' });
      await expect(service.toggleUser('1')).rejects.toThrow(BadRequestException);
    });

    it('should toggle user active status', async () => {
      mockDb.get.mockResolvedValue({ id: '1', is_active: true, role: 'USER' });
      mockDb.run.mockResolvedValue(true);

      const result = await service.toggleUser('1');
      expect(result.is_active).toBe(false);
    });
  });

  describe('deleteQuestion', () => {
    it('should delete question and return message', async () => {
      mockDb.run.mockResolvedValue(true);
      const result = await service.deleteQuestion('q1');
      expect(result).toHaveProperty('message');
    });
  });
});

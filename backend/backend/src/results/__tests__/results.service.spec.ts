import { Test, TestingModule } from '@nestjs/testing';
import { ResultsService } from '../results.service';
import { DatabaseService } from '../../database/database.service';
import { CacheService } from '../../cache/cache.service';
import { NotificationsGateway } from '../../notifications/notifications.gateway';

const mockDb = { get: jest.fn(), run: jest.fn(), all: jest.fn() };
const mockCache = { del: jest.fn(), delPattern: jest.fn() };
const mockNotif = { notifyUser: jest.fn(), broadcastLeaderboardUpdate: jest.fn() };

describe('ResultsService', () => {
  let service: ResultsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResultsService,
        { provide: DatabaseService, useValue: mockDb },
        { provide: CacheService, useValue: mockCache },
        { provide: NotificationsGateway, useValue: mockNotif },
      ],
    }).compile();

    service = module.get<ResultsService>(ResultsService);
    jest.clearAllMocks();
  });

  describe('submitQuiz', () => {
    const mockQuiz = { id: 'quiz1', xp_reward: 20, title: 'Test' };
    const mockQuestions = [
      { id: 'q1', correct_answer: 'A', explanation: 'Exp1', text: 'Q1' },
      { id: 'q2', correct_answer: 'B', explanation: 'Exp2', text: 'Q2' },
    ];
    const mockUser = { xp: 100, level: 1, total_score: 500, name: 'Test' };

    beforeEach(() => {
      mockDb.get
        .mockResolvedValueOnce(mockQuiz)                         // quiz
        .mockResolvedValueOnce({ c: '0' })                       // result count for badges
        .mockResolvedValueOnce({ c: '10' })                      // rank
        .mockResolvedValueOnce(null)                             // tournament
        .mockResolvedValue(mockUser);                            // user update
      mockDb.all.mockResolvedValue(mockQuestions);
      mockDb.run.mockResolvedValue(true);
    });

    it('should calculate score correctly', async () => {
      const result = await service.submitQuiz('user1', {
        quizId: 'quiz1',
        answers: [
          { questionId: 'q1', selected: 'A' }, // correct
          { questionId: 'q2', selected: 'C' }, // wrong
        ],
      });

      expect(result.correct).toBe(1);
      expect(result.wrong).toBe(1);
      expect(result.total).toBe(2);
      expect(result.percentage).toBe(50);
      expect(result.score).toBe(10); // 1 correct * 10
    });

    it('should return 100% for all correct answers', async () => {
      const result = await service.submitQuiz('user1', {
        quizId: 'quiz1',
        answers: [
          { questionId: 'q1', selected: 'A' },
          { questionId: 'q2', selected: 'B' },
        ],
      });
      expect(result.percentage).toBe(100);
      expect(result.correct).toBe(2);
    });
  });

  describe('getUserStats', () => {
    it('should return aggregated stats', async () => {
      const mockStats = {
        total_quizzes: '15',
        avg_percentage: '78.5',
        total_correct: '120',
        total_wrong: '30',
      };
      mockDb.get.mockResolvedValue(mockStats);

      const result = await service.getUserStats('user1');
      expect(result).toEqual(mockStats);
      expect(mockDb.get).toHaveBeenCalledWith(expect.stringContaining('FROM results'), ['user1']);
    });
  });
});

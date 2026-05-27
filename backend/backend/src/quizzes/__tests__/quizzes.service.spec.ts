import { Test, TestingModule } from '@nestjs/testing';
import { QuizzesService } from '../quizzes.service';
import { DatabaseService } from '../../database/database.service';
import { CacheService } from '../../cache/cache.service';
import { AiService } from '../../ai/ai.service';
import { NotFoundException } from '@nestjs/common';

const mockDb = { get: jest.fn(), run: jest.fn(), all: jest.fn() };
const mockCache = { cached: jest.fn(), del: jest.fn(), delPattern: jest.fn() };
const mockAi = { generateAndSave: jest.fn() };

describe('QuizzesService', () => {
  let service: QuizzesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QuizzesService,
        { provide: DatabaseService, useValue: mockDb },
        { provide: CacheService, useValue: mockCache },
        { provide: AiService, useValue: mockAi },
      ],
    }).compile();

    service = module.get<QuizzesService>(QuizzesService);
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return cached quiz list', async () => {
      const mockQuizzes = [{ id: '1', title: 'Grammar Quiz', category: 'GRAMMAR' }];
      mockCache.cached.mockResolvedValue(mockQuizzes);

      const result = await service.findAll();
      expect(result).toEqual(mockQuizzes);
      expect(mockCache.cached).toHaveBeenCalledWith('quizzes:list:all:all', 300, expect.any(Function));
    });
  });

  describe('findOne', () => {
    it('should throw NotFoundException if quiz not found', async () => {
      mockCache.cached.mockResolvedValue(null);
      await expect(service.findOne('non-existent-id')).rejects.toThrow(NotFoundException);
    });

    it('should return quiz with questions', async () => {
      const mockQuiz = { id: '1', title: 'Test Quiz' };
      const mockQuestions = [{ id: 'q1', text: 'Question 1' }];
      mockCache.cached.mockResolvedValue(mockQuiz);
      mockDb.all.mockResolvedValue(mockQuestions);

      const result = await service.findOne('1');
      expect(result).toMatchObject({ id: '1', title: 'Test Quiz', questions: mockQuestions });
    });
  });

  describe('checkAnswer', () => {
    it('should return correct for matching answer', async () => {
      mockDb.get.mockResolvedValue({ correct_answer: 'B', explanation: 'Because...' });
      const result = await service.checkAnswer('q1', 'B');
      expect(result.isCorrect).toBe(true);
      expect(result.correctAnswer).toBe('B');
    });

    it('should return incorrect for wrong answer', async () => {
      mockDb.get.mockResolvedValue({ correct_answer: 'A', explanation: 'Because...' });
      const result = await service.checkAnswer('q1', 'C');
      expect(result.isCorrect).toBe(false);
    });

    it('should be case insensitive', async () => {
      mockDb.get.mockResolvedValue({ correct_answer: 'A', explanation: '' });
      const result = await service.checkAnswer('q1', 'a');
      expect(result.isCorrect).toBe(true);
    });

    it('should throw NotFoundException for invalid question', async () => {
      mockDb.get.mockResolvedValue(null);
      await expect(service.checkAnswer('bad-id', 'A')).rejects.toThrow(NotFoundException);
    });
  });
});

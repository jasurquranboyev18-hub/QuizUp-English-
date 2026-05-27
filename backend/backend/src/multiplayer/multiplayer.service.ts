import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from '../database/database.service';

export interface GameRoom {
  id: string;
  code: string;
  quizId: string;
  hostId: string;
  status: 'waiting' | 'playing' | 'finished';
  players: GamePlayer[];
  currentQuestion: number;
  totalQuestions: number;
  createdAt: string;
}

export interface GamePlayer {
  userId: string;
  name: string;
  score: number;
  answers: number;
  ready: boolean;
}

@Injectable()
export class MultiplayerService {
  private rooms = new Map<string, GameRoom>();

  constructor(private readonly db: DatabaseService) {}

  async createRoom(hostId: string, quizId: string): Promise<GameRoom> {
    const quiz = await this.db.get<any>(`SELECT * FROM quizzes WHERE id=$1 AND is_active=true`, [quizId]);
    if (!quiz) throw new NotFoundException('Quiz not found');

    const questionCount = await this.db.get<any>(
      `SELECT COUNT(*) as c FROM questions WHERE quiz_id=$1`, [quizId],
    );
    if (parseInt(questionCount?.c || '0') < 3) {
      throw new BadRequestException('Quiz must have at least 3 questions for multiplayer');
    }

    const host = await this.db.get<any>(`SELECT id, name FROM users WHERE id=$1`, [hostId]);
    if (!host) throw new NotFoundException('Host not found');

    const code = this.generateCode();
    const room: GameRoom = {
      id: uuidv4(),
      code,
      quizId,
      hostId,
      status: 'waiting',
      players: [{ userId: hostId, name: host.name, score: 0, answers: 0, ready: false }],
      currentQuestion: 0,
      totalQuestions: parseInt(questionCount?.c || '0'),
      createdAt: new Date().toISOString(),
    };

    this.rooms.set(code, room);

    // 30 daqiqadan keyin xonani o'chirish
    setTimeout(() => this.rooms.delete(code), 30 * 60 * 1000);

    return room;
  }

  async joinRoom(code: string, userId: string): Promise<GameRoom> {
    const room = this.rooms.get(code.toUpperCase());
    if (!room) throw new NotFoundException('Room not found. Check the code and try again.');
    if (room.status !== 'waiting') throw new BadRequestException('Game already started');
    if (room.players.length >= 8) throw new BadRequestException('Room is full (max 8 players)');
    if (room.players.some(p => p.userId === userId)) return room;

    const user = await this.db.get<any>(`SELECT id, name FROM users WHERE id=$1`, [userId]);
    if (!user) throw new NotFoundException('User not found');

    room.players.push({ userId, name: user.name, score: 0, answers: 0, ready: false });
    return room;
  }

  getRoom(code: string): GameRoom | null {
    return this.rooms.get(code.toUpperCase()) || null;
  }

  setReady(code: string, userId: string): GameRoom | null {
    const room = this.rooms.get(code.toUpperCase());
    if (!room) return null;
    const player = room.players.find(p => p.userId === userId);
    if (player) player.ready = true;
    return room;
  }

  startGame(code: string, hostId: string): GameRoom | null {
    const room = this.rooms.get(code.toUpperCase());
    if (!room || room.hostId !== hostId) return null;
    if (room.players.length < 2) return null;
    room.status = 'playing';
    room.currentQuestion = 0;
    return room;
  }

  submitAnswer(code: string, userId: string, isCorrect: boolean, timeLeft: number): GameRoom | null {
    const room = this.rooms.get(code.toUpperCase());
    if (!room || room.status !== 'playing') return null;
    const player = room.players.find(p => p.userId === userId);
    if (!player) return null;

    // Tezroq javob bersa ko'proq ball
    const baseScore = isCorrect ? 100 : 0;
    const timeBonus = isCorrect ? Math.floor(timeLeft * 2) : 0;
    player.score += baseScore + timeBonus;
    player.answers += 1;
    return room;
  }

  nextQuestion(code: string, hostId: string): GameRoom | null {
    const room = this.rooms.get(code.toUpperCase());
    if (!room || room.hostId !== hostId) return null;
    room.currentQuestion += 1;
    if (room.currentQuestion >= room.totalQuestions) {
      room.status = 'finished';
    }
    return room;
  }

  getLeaderboard(code: string) {
    const room = this.rooms.get(code.toUpperCase());
    if (!room) return null;
    return [...room.players].sort((a, b) => b.score - a.score).map((p, i) => ({ ...p, rank: i + 1 }));
  }

  getActiveRooms() {
    const rooms: any[] = [];
    for (const [code, room] of this.rooms.entries()) {
      if (room.status === 'waiting') {
        rooms.push({ code, players: room.players.length, quizId: room.quizId });
      }
    }
    return rooms;
  }

  private generateCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
    if (this.rooms.has(code)) return this.generateCode();
    return code;
  }
}

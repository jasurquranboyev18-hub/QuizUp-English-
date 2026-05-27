import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { MultiplayerService } from './multiplayer.service';
import { CreateRoomDto, SubmitAnswerDto } from './dto/multiplayer.dto';
import type { AuthRequest } from '../common/types/auth-request.type';

@ApiTags('Multiplayer')
@Controller('multiplayer')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MultiplayerController {
  constructor(private readonly svc: MultiplayerService) {}

  @Post('create')
  create(@Request() req: AuthRequest, @Body() dto: CreateRoomDto) {
    return this.svc.createRoom(req.user.id, dto.quizId);
  }

  @Post('join/:code')
  join(@Request() req: AuthRequest, @Param('code') code: string) {
    return this.svc.joinRoom(code, req.user.id);
  }

  @Get('room/:code')
  getRoom(@Param('code') code: string) {
    const room = this.svc.getRoom(code);
    if (!room) return { error: 'Room not found' };
    return room;
  }

  @Post('ready/:code')
  setReady(@Request() req: AuthRequest, @Param('code') code: string) {
    return this.svc.setReady(code, req.user.id);
  }

  @Post('start/:code')
  start(@Request() req: AuthRequest, @Param('code') code: string) {
    return this.svc.startGame(code, req.user.id);
  }

  @Post('answer/:code')
  answer(@Request() req: AuthRequest, @Param('code') code: string, @Body() dto: SubmitAnswerDto) {
    return this.svc.submitAnswer(code, req.user.id, dto.isCorrect, dto.timeLeft);
  }

  @Post('next/:code')
  next(@Request() req: AuthRequest, @Param('code') code: string) {
    return this.svc.nextQuestion(code, req.user.id);
  }

  @Get('leaderboard/:code')
  leaderboard(@Param('code') code: string) {
    return this.svc.getLeaderboard(code);
  }

  @Get('rooms')
  getRooms() {
    return this.svc.getActiveRooms();
  }
}

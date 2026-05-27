// leaderboard/leaderboard.controller.ts
import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { LeaderboardService } from './leaderboard.service';

@ApiTags('Leaderboard')
@Controller('leaderboard')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class LeaderboardController {
  constructor(private readonly leaderboardService: LeaderboardService) {}

  @Get('global')
  getGlobal(@Query('limit') limit?: string) {
    return this.leaderboardService.getGlobal(limit ? parseInt(limit) : 50);
  }

  @Get('daily')
  getDaily(@Query('limit') limit?: string) {
    return this.leaderboardService.getDaily(limit ? parseInt(limit) : 50);
  }

  @Get('my-rank')
  getMyRank(@Request() req: any) {
    return this.leaderboardService.getMyRank(req.user.id);
  }
}

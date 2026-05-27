import { Controller, Get, Post, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { TournamentService } from './tournament.service';

@ApiTags('Tournament')
@Controller('tournament')
export class TournamentController {
  constructor(private readonly svc: TournamentService) {}

  @Get('current')
  getCurrent() { return this.svc.getCurrent(); }

  @Get('all')
  getAll() { return this.svc.getAll(); }

  @Get(':id/leaderboard')
  getLeaderboard(@Param('id') id: string) { return this.svc.getLeaderboard(id); }

  @Get(':id/my-rank')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  getMyRank(@Param('id') id: string, @Request() req: any) {
    return this.svc.getMyRank(id, req.user.id);
  }

  @Post('create-weekly')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  createWeekly() { return this.svc.createWeekly(); }
}

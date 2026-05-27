import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ReferralService } from './referral.service';

@ApiTags('Referral')
@Controller('referral')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ReferralController {
  constructor(private readonly svc: ReferralService) {}

  @Get('my-code')
  getMyCode(@Request() req: any) { return this.svc.getMyCode(req.user.id); }

  @Get('leaderboard')
  leaderboard() { return this.svc.getLeaderboard(); }
}

import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { StreakBotService } from './streak-bot.service';
import { TelegramChannelService } from './telegram-channel.service';
import { ConnectTelegramDto, SetReminderDto } from './dto/streak-bot.dto';
import type { AuthRequest } from '../common/types/auth-request.type';

@ApiTags('StreakBot')
@Controller('streak-bot')
export class StreakBotController {
  constructor(
    private readonly svc: StreakBotService,
    private readonly channel: TelegramChannelService,
  ) {}

  @Get('info')
  getBotLink() { return this.svc.getBotLink(); }

  @Post('connect')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  connect(@Request() req: AuthRequest, @Body() dto: ConnectTelegramDto) {
    return this.svc.saveChatId(req.user.id, dto.chatId);
  }

  @Post('reminder')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  setReminder(@Request() req: AuthRequest, @Body() dto: SetReminderDto) {
    return this.svc.setReminder(req.user.id, dto.enabled);
  }

  @Post('send-reminders')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  sendReminders() { return this.svc.sendStreakReminders(); }

  @Post('send-daily-question')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  sendDailyQuestion() { return this.channel.sendDailyQuestion(); }

  @Post('send-weekly-stats')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  sendWeeklyStats() { return this.channel.sendWeeklyStats(); }

  @Post('send-leaderboard')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  sendLeaderboard() { return this.channel.sendLeaderboardUpdate(); }
}

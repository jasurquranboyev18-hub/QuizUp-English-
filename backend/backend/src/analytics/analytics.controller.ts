// analytics/analytics.controller.ts
import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { AnalyticsService } from './analytics.service';

@ApiTags('Analytics')
@Controller('analytics')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('me')
  getMyAnalytics(@Request() req: any) {
    return this.analyticsService.getUserAnalytics(req.user.id);
  }

  @Get('platform')
  @UseGuards(AdminGuard)
  getPlatformAnalytics() {
    return this.analyticsService.getPlatformAnalytics();
  }
}

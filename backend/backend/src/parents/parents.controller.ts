import { Controller, Get, Post, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ParentsService } from './parents.service';
import { AddChildDto } from './dto/parents.dto';
import type { AuthRequest } from '../common/types/auth-request.type';

@ApiTags('Parents')
@Controller('parents')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ParentsController {
  constructor(private readonly svc: ParentsService) {}

  @Get('children')
  getChildren(@Request() req: AuthRequest) { return this.svc.getChildren(req.user.id); }

  @Post('add-child')
  addChild(@Request() req: AuthRequest, @Body() dto: AddChildDto) {
    return this.svc.addChild(req.user.id, dto.email);
  }

  @Delete('remove-child/:childId')
  removeChild(@Request() req: AuthRequest, @Param('childId') childId: string) {
    return this.svc.removeChild(req.user.id, childId);
  }

  @Get('child/:childId/progress')
  getChildProgress(@Request() req: AuthRequest, @Param('childId') childId: string) {
    return this.svc.getChildProgress(req.user.id, childId);
  }
}

import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { AiService } from './ai.service';
import { GenerateQuestionsDto, GenerateAndSaveDto } from './dto/generate.dto';

@ApiTags('AI')
@Controller('ai')
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth()
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('preview')
  preview(@Body() dto: GenerateQuestionsDto) {
    return this.aiService.previewQuestions(dto);
  }

  @Post('generate')
  generate(@Body() dto: GenerateAndSaveDto) {
    return this.aiService.generateAndSave(dto);
  }
}

import { Controller, Post, Get, Body, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ResultsService } from './results.service';
import { SubmitQuizDto } from '../quizzes/dto/submit-quiz.dto';

@ApiTags('Results')
@Controller('results')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ResultsController {
  constructor(private readonly resultsService: ResultsService) {}

  @Post('submit')
  submit(@Request() req: any, @Body() dto: SubmitQuizDto) {
    return this.resultsService.submitQuiz(req.user.id, dto);
  }

  @Get('history')
  getHistory(@Request() req: any) {
    return this.resultsService.getUserHistory(req.user.id);
  }

  @Get('stats')
  getStats(@Request() req: any) {
    return this.resultsService.getUserStats(req.user.id);
  }
}

import { Controller, Get, Post, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { QuizzesService } from './quizzes.service';
import { CheckAnswerDto, GenerateMoreDto } from './dto/quiz-actions.dto';

@ApiTags('Quizzes')
@Controller('quizzes')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class QuizzesController {
  constructor(private readonly quizzesService: QuizzesService) {}

  @Get()
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'difficulty', required: false })
  findAll(
    @Query('category') category?: string,
    @Query('difficulty') difficulty?: string,
  ) {
    return this.quizzesService.findAll(category, difficulty);
  }

  @Get('daily')
  getDaily() {
    return this.quizzesService.getDaily();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.quizzesService.findOne(id);
  }

  @Post('check-answer')
  checkAnswer(@Body() dto: CheckAnswerDto) {
    return this.quizzesService.checkAnswer(dto.questionId, dto.selected);
  }

  @Post(':id/generate-more')
  generateMoreQuestions(@Param('id') id: string, @Body() dto: GenerateMoreDto) {
    return this.quizzesService.generateMoreQuestions(id, dto.count || 5);
  }
}

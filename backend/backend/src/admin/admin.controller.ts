import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { AdminService } from './admin.service';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { CreateQuestionDto } from './dto/create-question.dto';
import { TrackLoginDto, SetLanguageDto } from './dto/admin-misc.dto';

@ApiTags('Admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth()
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  getStats() { return this.adminService.getDashboardStats(); }

  // Quizzes
  @Get('quizzes')
  listQuizzes() { return this.adminService.listQuizzes(); }

  @Post('quizzes')
  createQuiz(@Body() dto: CreateQuizDto) { return this.adminService.createQuiz(dto); }

  @Patch('quizzes/:id')
  updateQuiz(@Param('id') id: string, @Body() dto: Partial<CreateQuizDto>) { return this.adminService.updateQuiz(id, dto); }

  @Delete('quizzes/:id')
  deleteQuiz(@Param('id') id: string) { return this.adminService.deleteQuiz(id); }

  @Get('quizzes/:id/questions')
  getQuizQuestions(@Param('id') id: string) { return this.adminService.getQuizWithQuestions(id); }

  // Questions
  @Post('quizzes/:id/questions')
  addQuestion(@Param('id') quizId: string, @Body() dto: CreateQuestionDto) { return this.adminService.addQuestion(quizId, dto); }

  @Patch('questions/:id')
  updateQuestion(@Param('id') id: string, @Body() dto: Partial<CreateQuestionDto>) { return this.adminService.updateQuestion(id, dto); }

  @Delete('questions/:id')
  deleteQuestion(@Param('id') id: string) { return this.adminService.deleteQuestion(id); }

  // Users
  @Get('users')
  listUsers(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.adminService.listUsers(page ? +page : 1, limit ? +limit : 20);
  }

  @Patch('users/:id/toggle')
  toggleUser(@Param('id') id: string) { return this.adminService.toggleUser(id); }

  @Post('track-login')
  trackLogin(@Body() dto: TrackLoginDto) {
    return this.adminService.trackLogin(dto.userId);
  }

  @Post('set-language')
  setLanguage(@Body() dto: SetLanguageDto) {
    return this.adminService.setUserLanguage(dto.userId, dto.lang);
  }

  @Get('users/:id/certificate')
  getCertificate(@Param('id') id: string) {
    return this.adminService.getUserCertificateData(id);
  }
}

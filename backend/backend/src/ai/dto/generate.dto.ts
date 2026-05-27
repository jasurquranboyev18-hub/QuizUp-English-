import { IsString, IsNumber, IsOptional, IsIn, Min, Max, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

const CATEGORIES = ['GRAMMAR','VOCABULARY','READING','IELTS_BASIC'];
const DIFFICULTIES = ['BEGINNER','INTERMEDIATE','ADVANCED'];
const LANGS = ['en','uz','ru','fr','de','tr','ko','es','kk','ar'];

export class GenerateQuestionsDto {
  @ApiProperty() @IsString() @MinLength(3) topic: string;
  @ApiProperty() @IsString() @IsIn(CATEGORIES) category: string;
  @ApiProperty() @IsString() @IsIn(DIFFICULTIES) difficulty: string;
  @ApiProperty() @IsNumber() @Min(1) @Max(10) count: number;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @IsIn(LANGS) language?: string;
}

export class GenerateAndSaveDto extends GenerateQuestionsDto {
  @ApiProperty() @IsString() quizId: string;
}

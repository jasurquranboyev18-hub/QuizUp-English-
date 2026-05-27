import { IsString, IsOptional, IsBoolean, IsNumber, IsIn, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateQuizDto {
  @ApiProperty() @IsString() @MinLength(3) @MaxLength(100) title: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(500) description?: string;
  @ApiProperty() @IsString() @IsIn(['GRAMMAR','VOCABULARY','READING','IELTS_BASIC']) category: string;
  @ApiProperty() @IsString() @IsIn(['BEGINNER','INTERMEDIATE','ADVANCED']) difficulty: string;
  @ApiProperty({ required: false }) @IsOptional() @IsNumber() time_limit?: number;
  @ApiProperty({ required: false }) @IsOptional() @IsNumber() xp_reward?: number;
  @ApiProperty({ required: false }) @IsOptional() @IsBoolean() is_daily?: boolean;
}

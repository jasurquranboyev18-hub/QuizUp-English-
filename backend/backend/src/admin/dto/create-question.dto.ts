import { IsString, IsIn, IsOptional, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateQuestionDto {
  @ApiProperty() @IsString() @MinLength(5) @MaxLength(500) text: string;
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(200) option_a: string;
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(200) option_b: string;
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(200) option_c: string;
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(200) option_d: string;
  @ApiProperty() @IsString() @IsIn(['A','B','C','D']) correct_answer: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MaxLength(500) explanation?: string;
}

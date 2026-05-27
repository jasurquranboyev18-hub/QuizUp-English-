import { IsString, IsArray, IsOptional, IsNumber, ValidateNested, IsIn } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class AnswerDto {
  @ApiProperty() @IsString() questionId: string;
  @ApiProperty() @IsString() @IsIn(['A','B','C','D','']) selected: string;
}

export class SubmitQuizDto {
  @ApiProperty() @IsString() quizId: string;
  @ApiProperty({ type: [AnswerDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AnswerDto)
  answers: AnswerDto[];
  @ApiProperty({ required: false }) @IsOptional() @IsNumber() timeTaken?: number;
}

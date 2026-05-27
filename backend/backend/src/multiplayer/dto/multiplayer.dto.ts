import { IsString, IsBoolean, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRoomDto {
  @ApiProperty() @IsString() quizId: string;
}

export class SubmitAnswerDto {
  @ApiProperty() @IsBoolean() isCorrect: boolean;
  @ApiProperty() @IsNumber() @Min(0) @Max(30) timeLeft: number;
}

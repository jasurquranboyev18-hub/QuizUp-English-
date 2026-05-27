import { IsString, IsIn, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CheckAnswerDto {
  @ApiProperty() @IsString() questionId: string;
  @ApiProperty() @IsString() @IsIn(['A','B','C','D']) selected: string;
}

export class GenerateMoreDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(10)
  count?: number;
}

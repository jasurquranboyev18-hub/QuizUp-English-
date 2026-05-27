import { IsString, IsOptional, MinLength, MaxLength, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

const LOCALES = ['en','uz','ru','fr','de','tr','ko','es','kk','ar'];

export class UpdateProfileDto {
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MinLength(2) @MaxLength(60) name?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @IsIn(LOCALES) preferred_language?: string;
}

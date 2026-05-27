import { IsString, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TrackLoginDto {
  @ApiProperty() @IsString() userId: string;
}

export class SetLanguageDto {
  @ApiProperty() @IsString() userId: string;
  @ApiProperty() @IsString() @IsIn(['en','uz','ru','fr','de','tr','ko','es','kk','ar']) lang: string;
}

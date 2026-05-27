import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RefreshTokenDto {
  @ApiProperty() @IsString() refreshToken: string;
}

export class LogoutDto {
  @ApiProperty({ required: false }) @IsOptional() @IsString() refreshToken?: string;
}

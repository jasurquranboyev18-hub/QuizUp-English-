import { IsEmail } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddChildDto {
  @ApiProperty({ example: 'child@example.com' })
  @IsEmail()
  email: string;
}

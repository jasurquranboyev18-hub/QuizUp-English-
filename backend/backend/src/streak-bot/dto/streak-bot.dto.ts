import { IsString, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ConnectTelegramDto {
  @ApiProperty({ description: 'Telegram chat ID' })
  @IsString()
  chatId: string;
}

export class SetReminderDto {
  @ApiProperty()
  @IsBoolean()
  enabled: boolean;
}

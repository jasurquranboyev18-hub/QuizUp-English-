import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { StreakBotService } from './streak-bot.service';
import { StreakBotController } from './streak-bot.controller';
import { TelegramChannelService } from './telegram-channel.service';

@Module({
  imports: [DatabaseModule],
  providers: [StreakBotService, TelegramChannelService],
  controllers: [StreakBotController],
  exports: [StreakBotService, TelegramChannelService],
})
export class StreakBotModule {}

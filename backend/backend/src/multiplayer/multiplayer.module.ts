import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { MultiplayerService } from './multiplayer.service';
import { MultiplayerController } from './multiplayer.controller';

@Module({
  imports: [DatabaseModule],
  providers: [MultiplayerService],
  controllers: [MultiplayerController],
  exports: [MultiplayerService],
})
export class MultiplayerModule {}

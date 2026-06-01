import { Module } from '@nestjs/common';
import { IsbnService } from './isbn.service';
import { IsbnController } from './isbn.controller';

@Module({
  controllers: [IsbnController],
  providers: [IsbnService],
})
export class IsbnModule {}

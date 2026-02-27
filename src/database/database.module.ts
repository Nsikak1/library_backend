import { Module } from '@nestjs/common';
import { DatabaseService } from './database.service';
import { DatabaseController } from './database.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DBSpreadsheetRow } from './entities/database.entity';

@Module({
  imports: [TypeOrmModule.forFeature([DBSpreadsheetRow])],
  controllers: [DatabaseController],
  providers: [DatabaseService],
})
export class DatabaseModule {}

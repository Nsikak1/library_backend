import { Module } from '@nestjs/common';
import { DatabaseService } from './database.service';
import { DatabaseController } from './database.controller';
import { HashController } from './hash.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Book } from './entities/database.entity';
import { ScannedPage } from './entities/scannedPage.entity';
import { IsbnService } from './isbn/isbn.service';
import { AccessionNumber } from './entities/accession.entity';
import { BellTimings } from './entities/bellTimings.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Book, ScannedPage, AccessionNumber, BellTimings]),
  ],
  controllers: [DatabaseController, HashController],
  providers: [DatabaseService, IsbnService],
  exports: [DatabaseService],
})
export class DatabaseModule {}

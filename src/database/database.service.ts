import { Injectable } from '@nestjs/common';
import { type Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { DBSpreadsheetRow } from './entities/database.entity';

@Injectable()
export class DatabaseService {
  constructor(
    @InjectRepository(DBSpreadsheetRow)
    private spreadsheetRepo: Repository<DBSpreadsheetRow>,
  ) {}

  create(data: Partial<DBSpreadsheetRow>) {
    return this.spreadsheetRepo.save(data);
  }

  async findAll() {
    return await this.spreadsheetRepo.find();
  }

  async findOne(id: number): Promise<DBSpreadsheetRow | null> {
    return await this.spreadsheetRepo.findOneBy({ id });
  }
  async update(id: number, data: Partial<DBSpreadsheetRow>) {
    // const spreadsheet = await this.findOne(id);
    return await this.spreadsheetRepo.update(id, data);
  }

  async remove(id: number) {
    return await this.spreadsheetRepo.delete(id);
  }
}

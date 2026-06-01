import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { DatabaseService } from './database.service';
import { CreateDatabaseDto } from './dto/create-database.dto';
import { Book } from './entities/database.entity';

@Controller()
export class DatabaseController {
  constructor(private readonly databaseService: DatabaseService) {}

  @Post()
  async create(@Body() createDatabaseDto: Partial<Book>) {
    return await this.databaseService.create(createDatabaseDto);
  }

  // POST http://localhost:3000/database/
  @Get()
  async findAll() {
    return await this.databaseService.findAll();
  }
  // http://localhost:3000/database/

  @Get(':isbn')
  async findOne(@Param('isbn') isbn: string) {
    return await this.databaseService.findOne(isbn);
  }

  @Patch(':isbn')
  update(
    @Param('isbn') isbn: string,
    @Body() updateDatabaseDto: CreateDatabaseDto,
  ) {
    return this.databaseService.update(isbn, updateDatabaseDto);
  }

  @Delete(':id')
  remove(@Param('isbn') isbn: string) {
    return this.databaseService.removeIsbn(isbn);
  }
}

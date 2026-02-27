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
import { UpdateDatabaseDto } from './dto/update-database.dto';

@Controller('database')
export class DatabaseController {
  constructor(private readonly databaseService: DatabaseService) {}

  @Post()
  async create(@Body() createDatabaseDto: CreateDatabaseDto) {
    return await this.databaseService.create(createDatabaseDto);
  }

  // POST http://localhost:3000/database/
  @Get()
  async findAll() {
    return await this.databaseService.findAll();
  }
  // http://localhost:3000/database/

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.databaseService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateDatabaseDto: UpdateDatabaseDto,
  ) {
    return this.databaseService.update(+id, updateDatabaseDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.databaseService.remove(+id);
  }
}

import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { IsbnService } from './isbn.service';
import { CreateIsbnDto } from './dto/create-isbn.dto';
import { UpdateIsbnDto } from './dto/update-isbn.dto';

@Controller('isbn')
export class IsbnController {
  constructor(private readonly isbnService: IsbnService) {}

  @Post()
  create(@Body() createIsbnDto: CreateIsbnDto) {
    return this.isbnService.create(createIsbnDto);
  }

  @Get()
  findAll() {
    return this.isbnService.findAll();
  }

  @Get(':isbn')
  findOne(@Param('isbn') isbn: string) {
    return this.isbnService.findOne({ isbn });
  }

  @Delete(':isbn')
  remove(@Param('isbn') isbn: string) {
    return this.isbnService.remove({ isbn });
  }
}

import { Injectable } from '@nestjs/common';
import { CreateIsbnDto } from './dto/create-isbn.dto';

@Injectable()
export class IsbnService {
  create(createIsbnDto: CreateIsbnDto) {
    return `In isbn create ${createIsbnDto.isbn}`;
  }

  findAll() {
    return `In isbn findAll`;
  }

  findOne(createIsbnDto: CreateIsbnDto) {
    return `In isbn findOne ${createIsbnDto.isbn}`;
  }

  remove(createIsbnDto: CreateIsbnDto) {
    return `In isbn remove ${createIsbnDto.isbn}`;
  }
}

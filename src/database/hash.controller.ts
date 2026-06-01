import {
  Controller,
  Get,
  HttpException,
  HttpStatus,
  NotFoundException,
  Param,
} from '@nestjs/common';
import { DatabaseService } from './database.service';

@Controller('hash')
export class HashController {
  constructor(private readonly databaseService: DatabaseService) {}

  @Get(':hash')
  async getResultByHash(@Param('hash') hash: string) {
    try {
      const result = await this.databaseService.getScannedPageByHash(hash);
      if (!result) {
        throw new NotFoundException('Scanned page not found');
      }
      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new HttpException(
        {
          statuscode: HttpStatus.NOT_FOUND,
          message,
        },
        HttpStatus.NOT_FOUND,
      );
    }
  }
}

import { Controller, Get, Post } from '@nestjs/common';
import { ImageAnalysisService } from './image-analysis.service';
// import { UpdateImageAnalysisDto } from './dto/update-image-analysis.dto';
// import * as fs from 'fs';
// import path from 'path';
// import { ConfigService } from '@nestjs/config';
import { DatabaseService } from 'src/database/database.service';
import { BellTimings } from 'src/database/entities/bellTimings.entity';

@Controller('bellTimings')
export class ImageAnalysisController {
  constructor(
    private readonly imageAnalysisService: ImageAnalysisService,
    private readonly database: DatabaseService,
  ) {}

  @Post()
  async getBellTimings() {
    const bellTimings = await this.database.getBellTimings();
    if (!bellTimings) {
      return null;
    }
    return JSON.parse(bellTimings) as unknown;
  }

  @Get()
  async find() {
    const bellTimings = await this.database.getBellTimings();
    if (!bellTimings) {
      return null;
    }
    return JSON.parse(bellTimings) as BellTimings;
  }
}

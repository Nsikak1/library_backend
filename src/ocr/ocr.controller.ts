import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFile,
  Body,
  Query,
  UploadedFiles,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { OcrService } from './ocr.service';
import { CreateOcrDto } from './dto/create-ocr.dto';
import { OcrAnalysisResultDto } from './dto/ocr-response.dto';
import { CreateDatabaseDto } from 'src/database/dto/create-database.dto';

@Controller('ocr')
export class OcrController {
  constructor(private readonly ocrService: OcrService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('image', {
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  async predict(
    @UploadedFile() file: CreateOcrDto['image'],
    @Body() body: CreateOcrDto,
  ) {
    return await this.ocrService.predict(file, body.fileType);
  }

  @Post('/upload')
  @UseInterceptors(FilesInterceptor('images'))
  async upload(
    @UploadedFiles() file: Express.Multer.File[],
    @Body() body: CreateOcrDto,
  ) {
    console.log('Received files: ', file.length);

    return await this.ocrService.upload(file, body.fileType);
  }

  @Get('bulkscan')
  async getAllPages() {
    return await this.ocrService.getScannedPages();
  }

  /**
   * Cluster detected polygons into columns using density-based clustering
   * This endpoint analyzes the OCR results and groups text regions by column
   *
   * @param eps - DBSCAN epsilon parameter (neighborhood radius in pixels) - default: 150
   * @param minPoints - DBSCAN minPoints parameter (minimum neighbors) - default: 3
   * @returns OcrAnalysisResult with clustering information and column metadata
   */
  @Get('cluster')
  clusterPolygons(
    @Query('eps') eps?: string,
    @Query('minPoints') minPoints?: string,
  ): OcrAnalysisResultDto {
    // Convert query parameters to numbers with defaults
    const epsValue = eps ? parseInt(eps, 10) : 150;
    const minPointsValue = minPoints ? parseInt(minPoints, 10) : 3;

    console.log(`Clustering with eps=${epsValue}, minPoints=${minPointsValue}`);

    // Call the service method to perform clustering
    return this.ocrService.clusterBoundingBoxes();
  }

  @Get('scannedPages')
  getScannedPages() {
    return this.ocrService.getScannedPages();
  }

  @Get(':isbn')
  findOne(@Param('isbn') isbn: string) {
    return this.ocrService.findOneIsbn(isbn);
  }

  @Patch(':isbn')
  update(@Param('isbn') isbn: string, @Body() data: CreateDatabaseDto) {
    return this.ocrService.update(isbn, data);
  }

  @Delete(':id')
  remove(@Param('isbn') isbn: string) {
    return this.ocrService.remove(isbn);
  }
}

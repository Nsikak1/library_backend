import { Module } from '@nestjs/common';
import { ImageAnalysisService } from './image-analysis.service';
import { ImageAnalysisController } from './image-analysis.controller';
import { UploadImageController } from './upload-image/upload-image.controller';
import { DatabaseModule } from 'src/database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [ImageAnalysisController, UploadImageController],
  providers: [ImageAnalysisService],
})
export class ImageAnalysisModule {}

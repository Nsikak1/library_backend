import {
  Controller,
  FileTypeValidator,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ImageAnalysisService } from '../image-analysis.service';
import { FileInterceptor } from '@nestjs/platform-express';
// import { diskStorage } from 'multer';

@Controller('analyze-image')
export class UploadImageController {
  constructor(private readonly ImageAnalysisService: ImageAnalysisService) {}

  @Post()
  @UseInterceptors(FileInterceptor('image'))
  async analyzeImage(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // 5MB
          new FileTypeValidator({
            fileType: /image\/(jpeg|jpg|png|webp|gif)/,
            skipMagicNumbersValidation: true,
          }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    const analysisResult = await this.ImageAnalysisService.analyze(file);

    return {
      message: ` image(s) analyzed successfully`,
      analysis: analysisResult,
    };
  }
}

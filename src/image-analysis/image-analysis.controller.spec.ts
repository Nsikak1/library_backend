import { Test, TestingModule } from '@nestjs/testing';
import { ImageAnalysisController } from './image-analysis.controller';
import { ImageAnalysisService } from './image-analysis.service';

describe('ImageAnalysisController', () => {
  let controller: ImageAnalysisController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ImageAnalysisController],
      providers: [ImageAnalysisService],
    }).compile();

    controller = module.get<ImageAnalysisController>(ImageAnalysisController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});

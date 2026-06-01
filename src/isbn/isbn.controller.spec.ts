import { Test, TestingModule } from '@nestjs/testing';
import { IsbnController } from './isbn.controller';
import { IsbnService } from './isbn.service';

describe('IsbnController', () => {
  let controller: IsbnController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [IsbnController],
      providers: [IsbnService],
    }).compile();

    controller = module.get<IsbnController>(IsbnController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});

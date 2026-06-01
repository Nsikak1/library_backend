import { Test, TestingModule } from '@nestjs/testing';
import { IsbnService } from './isbn.service';

describe('IsbnService', () => {
  let service: IsbnService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [IsbnService],
    }).compile();

    service = module.get<IsbnService>(IsbnService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});

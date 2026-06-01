import type { Express } from 'express';

export class CreateOcrDto {
  image: Express.Multer.File;
  fileType?: number; // 0 for PDF, 1 for images (default: 1)
}

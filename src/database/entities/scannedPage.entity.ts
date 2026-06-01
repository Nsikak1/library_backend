import { type OcrResponse } from 'src/types/ocr-response.types';
import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

@Entity()
export class ScannedPage {
  @PrimaryColumn()
  hash: string;

  @Column()
  filename: string;

  @CreateDateColumn()
  created_at: Date;

  @Column('json', { nullable: true })
  ocrData: OcrResponse | null;

  @Column('json', { nullable: true })
  sortedColumns: {
    isbn: Array<string> | null;
    booknames: Array<string> | null;
    accession: Array<string> | null;
  };
}

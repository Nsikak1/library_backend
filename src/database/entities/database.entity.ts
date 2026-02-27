import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class DBSpreadsheetRow {
  @PrimaryGeneratedColumn()
  id: number;
  @Column()
  accession: string;
  @Column()
  book_name: string;
  @Column({ unique: true })
  isbn: string;
  @Column()
  book_type: string;
  @Column()
  author: string;
  @Column('timestamp')
  published: Date;
  @Column()
  num_of_pages: number;
  @Column()
  image_links: string;
  @Column()
  language: string;
}

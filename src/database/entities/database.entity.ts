import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { AccessionNumber } from './accession.entity';

@Entity()
export class Book {
  @PrimaryColumn({ unique: true })
  isbn_13: string;

  @Column({ unique: true, nullable: true })
  isbn_10: string;

  // Virtual getter/setter that defaults to isbn_13
  get isbn(): string {
    return this.isbn_13;
  }

  set isbn(value: string) {
    this.isbn_13 = value;
  }

  @OneToMany(() => AccessionNumber, (accession) => accession.book, {
    cascade: true,
    eager: true, // auto-loads accessions when querying a book
  })
  accession: AccessionNumber[];

  @Column({ nullable: true })
  book_name: string;

  @Column({ nullable: true })
  book_type: string;

  @Column({ nullable: true })
  author: string;

  @Column({ type: 'timestamp', nullable: true })
  published: Date;

  @Column({ nullable: true })
  published_string: string;

  @Column({ nullable: true })
  num_of_pages: number;

  @Column({ nullable: true })
  image_links: string;

  @Column({ nullable: true })
  language: string;

  @Column({ default: 'system', nullable: true })
  created_by: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  searchedAllSource: boolean;
}

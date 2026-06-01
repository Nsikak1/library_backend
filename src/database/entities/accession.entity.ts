import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { Book } from './database.entity';

@Entity()
export class AccessionNumber {
  @PrimaryColumn({ unique: true })
  accession: string;

  @ManyToOne(() => Book, (book) => book.accession, {
    onDelete: 'CASCADE', // deleting a book removes its accession numbers
  })
  @JoinColumn({ name: 'book_id', referencedColumnName: 'isbn_13' }) // FK points to isbn_13
  book: Book;
}

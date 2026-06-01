import { type Book } from '../entities/database.entity';

export class CreateDatabaseDto {
  books: Partial<Book>[];
}

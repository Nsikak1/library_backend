export interface IsbnReturnObject {
  accession: string;
  book_name: string;
  isbn: string;
  book_type: string;
  author: string;
  published: string;
  num_of_pages: number;
  image_link: ImageLinks;
  language: string;
  description?: string;
  isbn10?: string;
}

interface ImageLinks {
  small?: string;
  large?: string;
}

export type isbnReturn = [string, Partial<IsbnReturnObject>];

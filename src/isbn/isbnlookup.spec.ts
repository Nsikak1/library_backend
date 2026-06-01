import {
  googleBooksLookup,
  openLibIsbn,
  openLibLookup,
  searchAllIsbnSource,
} from './isbnlookup';
import { describe, it, expect } from 'vitest';

describe('ISBN Lookup Functions', () => {
  it('should lookup ISBN details from Google Books', async () => {
    const result = await googleBooksLookup('9780134685991');
    expect(result).toBeDefined();
    expect(result![0]).toBe('google');
    const book = result![1];
    expect(book.book_name?.toLowerCase()).toBe('Effective Java'.toLowerCase());
  });

  it('should lookup ISBN details from Open Library', async () => {
    const result = await openLibLookup('9780134685991');
    expect(result).toBeDefined();
    expect(result![0]).toBe('openLib');
    const book = result![1];
    expect(book.book_name?.toLowerCase()).toBe('Effective Java'.toLowerCase());
  });

  it('should lookup ISBN details from Open Library Isbn', async () => {
    const result = await openLibIsbn('9780134685991');
    expect(result).toBeDefined();
    expect(result![0]).toBe('openLibIsbn');
    const book = result![1];
    expect(book.book_name?.toLowerCase()).toBe('Effective Java'.toLowerCase());
  });

  it('should return undefined for invalid ISBN From Google Books', async () => {
    const result = await googleBooksLookup('invalid-isbn');
    expect(result).toBeUndefined();
  });

  it('should return undefined for invalid ISBN from Open Library', async () => {
    const result = await openLibLookup('invalid-isbn');
    expect(result).toBeUndefined();
  });

  it('should lookup ISBN from all source', async () => {
    const result = await searchAllIsbnSource('9780134685991');
    // expect(result).toBeDefined();
    console.log('result: ', result);

    // expect(result![0]).toBe('isbnDb');
    // const book = result![1];
    // expect(book?.book_name?.toLowerCase()).toBe('Effective Java'.toLowerCase());
  });
});

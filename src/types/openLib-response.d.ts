export type isbnKey = `ISBN:${string}`;
export interface OpenLibJsonResponse {
  [isbnKey]: OpenLibBook;
}
export interface OpenLibBook {
  url: string;
  key: string;
  title: string;
  authors: Array<AuthorInfo>;
  number_of_pages: number;
  pagination: string;
  by_statement: string;
  identifiers: IdentifierInfo;
  classifications?: OpenLibraryClassifications;
  publishers: NamedEntity;
  publish_places: NamedEntity;
  publish_date: string;
  subjects: SubjectEntity[];
  subject_places: SubjectEntity[];
  subject_times: SubjectEntity[];
  links?: OpenLibraryLink[];
  cover?: OpenLibraryCover;
  languages?: OpenLibraryKey[];
}

export interface AuthorInfo {
  url: string;
  name: string;
}

export interface IdentifierInfo {
  goodreads: string[];
  librarything?: string[];
  isbn_10?: string[];
  lccn?: string[];
  oclc?: string[];
  openlibrary?: string[];
}

export interface OpenLibraryClassifications {
  lc_classifications?: string[];
  dewey_decimal_class?: string[];
  [key: string]: string[] | undefined;
}

/** * Reusable type for entities that only contain a "name" property
 * (like publishers and publish_places)
 */
export interface NamedEntity {
  name: string;
}

/** * Reusable type for entities that contain a "name" and "url"
 * (like subjects, subject_places, and subject_times)
 */
export interface SubjectEntity {
  name: string;
  url: string;
}

export interface OpenLibraryLink {
  title: string;
  url: string;
}

export interface OpenLibraryCover {
  small: string;
  medium: string;
  large: string;
}

export interface OpenLibraryKey {
  key: string;
}

/***
 * Type definition for the response from the Open Library API
 */

export interface OpenLibIsbnResponse {
  description: OpenLibKeyValuePair;
  identifier: IdentifierInfo;
  title: string;
  publish_date: string;
  publishers: string[];
  type: OpenLibraryKey;
  isbn_10: string[];
  oclc_numbers: string[];
  isbn_13: string[];
  ocaid: string;
  physical_format: string;
  publish_places: string[];
  languages: OpenLibraryKey[];
  copyright_date: string;
  edition_name: string;
  pagination: string;
  covers: number[];
  source_records: string[];
  author: string[];
  lexile: string;
  key: string;
  number_of_pages: number;
  works: OpenLibraryKey[];
  latest_revision: number;
  revision: number;
  created: OpenLibKeyValuePair;
  last_modified: OpenLibKeyValuePair;
}

export interface OpenLibKeyValuePair {
  type: string;
  value: string;
}

import { Injectable } from '@nestjs/common';
import { Not, type Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Book } from './entities/database.entity';
import { AccessionNumber } from './entities/accession.entity';
import { CreateDatabaseDto } from './dto/create-database.dto';
import { ScannedPage } from './entities/scannedPage.entity';
import fs from 'fs';
import { BellTimings } from './entities/bellTimings.entity';

@Injectable()
export class DatabaseService {
  constructor(
    @InjectRepository(Book)
    private spreadsheetRepo: Repository<Book>,
    @InjectRepository(ScannedPage)
    private scannedPageRepo: Repository<ScannedPage>,
    @InjectRepository(AccessionNumber)
    private accessionRepo: Repository<AccessionNumber>,
    @InjectRepository(BellTimings)
    private bellTimingsRepo: Repository<BellTimings>,
  ) {}

  private sanitizeBookData(data: Partial<Book>) {
    const copy: Partial<Book> = { ...data };

    // Handle empty string for numeric fields
    const cp = copy as Record<string, unknown>;
    // Map incoming `isbn` field to `isbn_13` if present
    if (cp['isbn'] && !cp['isbn_13']) {
      const s = cp['isbn'];
      cp['isbn_13'] = typeof s === 'string' ? s : JSON.stringify(s);
      delete cp['isbn'];
    }
    if (cp['num_of_pages'] === '') {
      delete cp['num_of_pages'];
    } else if (
      cp['num_of_pages'] !== undefined &&
      cp['num_of_pages'] !== null
    ) {
      const n = Number(cp['num_of_pages']);
      if (!Number.isNaN(n)) cp['num_of_pages'] = n;
    }

    // Normalize published: accept year strings or ISO strings
    if (copy.published && typeof copy.published === 'string') {
      const parsed = Date.parse(String(copy.published));
      if (!Number.isNaN(parsed)) copy.published = new Date(parsed);
    }

    return copy;
  }

  async getScannedPageByHash(hash: string) {
    const hashedObject = await this.scannedPageRepo.findOneBy({ hash });
    if (!hashedObject) {
      // throw new Error('Scanned page not found');
      return null;
    }
    return hashedObject;
  }

  async bellTimingExist(hash: string) {
    const bellTiming = await this.bellTimingsRepo.findOneBy({ hash });
    return Boolean(bellTiming);
  }

  async saveBellTimings(bellTimings: Partial<BellTimings>) {
    return await this.bellTimingsRepo.save(bellTimings);
  }

  async deleteBellTimings(hash: string) {
    return await this.bellTimingsRepo.delete({ hash });
  }

  async getAllBellTimingsExcept(hash: string) {
    return await this.bellTimingsRepo.find({ where: { hash: Not(hash) } });
  }

  async getBellTimings(): Promise<string | null> {
    const results = await this.bellTimingsRepo.find({
      order: { created_at: 'DESC' },
      take: 1,
    });
    return results.length > 0 ? results[0].schedule : null;
  }

  async saveScannedPage(
    scannedPage: Partial<ScannedPage>,
    file: Express.Multer.File,
  ) {
    fs.writeFileSync(
      `${process.cwd()}/uploads/${scannedPage.filename}`,
      file.buffer,
    );
    return await this.scannedPageRepo.save(scannedPage);
  }

  async getScannedPages() {
    const scannedPages = await this.scannedPageRepo.find();
    if (scannedPages.length < 10) {
      return scannedPages;
    }
    return Array.from({ length: 10 }, (_, i) => scannedPages[i]);
  }

  async create(data: Partial<Book>) {
    // Exclude the accession property from create to avoid OneToMany relationship issues
    const { accession, ...createData } = data;
    const sanitizedCreate = this.sanitizeBookData(createData);
    const saved = await this.spreadsheetRepo.save(sanitizedCreate);

    // save the accession(s) (if provided) and link them to the saved book
    if (accession) {
      const accessionValues = Array.isArray(accession)
        ? accession
        : [accession];
      const accessionEntities = accessionValues.map((a) => {
        const val = typeof a === 'string' ? a : JSON.stringify(a);
        return this.accessionRepo.create({ accession: val, book: saved });
      });
      try {
        await this.accessionRepo.save(accessionEntities);
      } catch (err) {
        console.warn('accession save error', err);
      }
    }

    // return the book with accessions loaded (OneToMany eager)
    return await this.spreadsheetRepo.findOneBy({ isbn_13: saved.isbn_13 });
  }

  async findAll() {
    return await this.spreadsheetRepo.find();
  }

  async findOne(isbn: string): Promise<Book | null> {
    return await this.spreadsheetRepo.findOneBy({ isbn_13: isbn });
  }

  async update(isbn: string, data: CreateDatabaseDto) {
    // const spreadsheet = await this.findOne(isbn);
    const bookData = Array.isArray(data.books) ? data.books[0] : data.books;
    // Exclude the accession property from update to avoid OneToMany relationship issues
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { accession, ...updateData } = bookData;
    const sanitizedUpdate = this.sanitizeBookData(updateData);
    return await this.spreadsheetRepo.update(
      { isbn_13: isbn },
      sanitizedUpdate,
    );
  }

  async removeIsbn(isbn: string) {
    return await this.spreadsheetRepo.delete({ isbn_13: isbn });
  }
}

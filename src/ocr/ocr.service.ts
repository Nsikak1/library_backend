import { Injectable } from '@nestjs/common';
import { CreateOcrDto } from './dto/create-ocr.dto';
// import {
//   OcrResponseDto,
//   OcrAnalysisResultDto,
//   PolygonCentroidDto,
//   ClusteringResultDto,
//   ColumnInfoDto,
// } from './dto/ocr-response.dto';
import {
  OcrResponse,
  PolygonCentroid,
  ClusteringResult,
  ColumnInfo,
  OcrAnalysisResult,
  Polygon,
  ResposeObject,
  sortedColumns,
  // Coordinate,
} from '../types/ocr-response.types';
import axios from 'axios';
import fs from 'fs';
import clustering from 'density-clustering';
import { DatabaseService } from 'src/database/database.service';
import { createHash } from 'crypto';
import { CreateDatabaseDto } from 'src/database/dto/create-database.dto';
//import './test.mjs';

// OCR status constants - no runtime overhead
const OCR_STATUS = {
  SUCCESS: 'SUCCESS',
  ALREADY_EXISTS: 'ALREADY_EXISTS',
  FAILED: 'FAILED',
} as const;

type uploadReturn = {
  file: string;
  data: (typeof OCR_STATUS)[keyof typeof OCR_STATUS];
};
/**
 * OcrService
 * Handles OCR processing, polygon detection, and column clustering
 * Manages type-safe operations on OCR data with validation
 */
@Injectable()
export class OcrService {
  constructor(private readonly db: DatabaseService) {}
  /** Stores the current OCR response data */
  private result: OcrResponse | null = null;
  private sortedPolygons: Array<Array<number>> = [];
  private rec_text: Array<string> = [];
  private sortedIsbn: Array<string> | null = null;
  private sortedBookName: Array<string> | null = null;
  private sortedAccession: Array<string> | null = null;
  private sortedColumnText: Array<Array<string>> | null = null;

  async upload(files: Express.Multer.File[], fileType: number = 1) {
    const results: uploadReturn[] = [];
    for (const file of files) {
      const fileHash = createHash('sha256').update(file.buffer).digest('hex');

      console.log('fileHash: ', fileHash);

      const scannedPage = await this.db.getScannedPageByHash(fileHash);
      if (scannedPage) {
        results.push({ file: fileHash, data: OCR_STATUS.ALREADY_EXISTS });
        continue;
      }

      await this.paddleOcrApiInference(file, fileType);

      await this.db.saveScannedPage(
        {
          hash: fileHash,
          filename: file.originalname,
          ocrData: this.result,
          sortedColumns: {
            isbn: this.sortedIsbn,
            booknames: this.sortedBookName,
            accession: this.sortedAccession,
          },
        },
        file,
      );
      results.push({ file: fileHash, data: OCR_STATUS.SUCCESS });
    }
    return results;
  }

  //

  /**
   * Run OCR prediction on uploaded file
   * @param file Uploaded image file from Multer
   * @param fileType File type: 0 for PDF, 1 for images (default: 1)
   * @returns Promise with OCR processing result
   */
  async predict(file: CreateOcrDto['image'], fileType: number = 1) {
    // compute the hash and compare if it already exists
    const fileHash = createHash('sha256').update(file.buffer).digest('hex');

    const scannedPage = await this.db.getScannedPageByHash(fileHash);
    if (scannedPage) {
      return {
        hash: scannedPage.hash,
        filename: scannedPage.filename,
        sortedColumns: {
          isbn: scannedPage.sortedColumns.isbn,
          bookname: scannedPage.sortedColumns.booknames,
          accession: scannedPage.sortedColumns.accession,
        },
      };
    }

    const result = await this.paddleOcrApiInference(file, fileType);

    if (!result) {
      throw new Error('Failed to process OCR: ', result);
    }

    await this.db.saveScannedPage(
      {
        hash: fileHash,
        filename: file.originalname,
        ocrData: this.result,
        sortedColumns: {
          isbn: this.sortedIsbn,
          booknames: this.sortedBookName,
          accession: this.sortedAccession,
        },
      },
      file,
    );

    return {
      hash: fileHash,
      filename: file.originalname,
      sortedColumns: {
        isbn: this.sortedIsbn,
        booknames: this.sortedBookName,
        accession: this.sortedAccession,
      },
    };
  }

  /**
   * Detect isbn number format, accession from the sorted cluster
   */

  detectIsbnFormat(sortedColumnText: string[][]): sortedColumns {
    return this.detectColumnsFromText(sortedColumnText);
  }

  /**
   * Find all OCR records
   * @returns Status message
   */
  async getScannedPages() {
    return await this.db.getScannedPages();
  }

  /**
   * Find one OCR record by ID
   * @param id Record ID
   * @returns Status message
   */
  async findOneIsbn(isbn: string) {
    return await this.db.findOne(isbn);
  }

  /**
   * Update OCR record
   * @param id Record ID
   * @returns Status message
   */
  async update(isbn: string, data: CreateDatabaseDto) {
    const isbnRecord = await this.db.update(isbn, data);
    return `This action updates a #${isbn} record`;
  }

  /**
   * Remove OCR record
   * @param id Record ID
   * @returns Status message
   */
  async remove(isbn: string) {
    await this.db.removeIsbn(isbn);
    return `This action removes a #${isbn} ocr`;
  }

  /**
   * Main OCR API inference method
   * Calls PaddleOCR API, validates response, and saves results
   *
   * @param file - Uploaded image file from Multer
   * @param fileType - File type: 0 for PDF, 1 for images (default: 1)
   * @returns Promise with processing result
   * @throws Error if API call fails or response is invalid
   */
  private async paddleOcrApiInference(
    file: CreateOcrDto['image'],
    fileType: number = 1,
  ) {
    if (!file) {
      throw new Error('No file provided');
    }

    const API_URL = process.env.PADDLE_API_URL;
    const API_TOKEN = process.env.PADDLE_API_TOKEN;

    if (!API_URL || !API_TOKEN) {
      throw new Error(
        'Missing PADDLE_API_URL or PADDLE_API_TOKEN environment variables',
      );
    }

    const { originalname: input_filename, buffer } = file;

    const headers = {
      Authorization: `token ${API_TOKEN}`,
      'Content-Type': 'application/json',
    };

    const required_payload = {
      file: buffer.toString('base64'),
      fileType: fileType,
    };

    const optional_payload = {
      useDocOrientationClassify: false,
      useDocUnwarping: false,
      useTextlineOrientation: false,
    };

    const payload = { ...required_payload, ...optional_payload };

    try {
      const response = await axios.get('http://localhost:3000/result.json');

      // const response = await axios.get(API_URL, {
      //   headers,
      //   data: payload,
      // });

      if (response.status !== 200) {
        throw new Error(`PaddleOCR API returned status ${response.status}`);
      }

      console.log('OCR API Response Status:', response.status);

      // Extract result from response - may be nested under 'result' key
      const ocrData = response.data as ResposeObject;
      this.result = ocrData.result;

      // Save results to file system
      const working_dir = process.cwd();
      const output_dir = `${working_dir}/uploads`;
      fs.mkdirSync(output_dir, { recursive: true });
      fs.writeFileSync(
        `${output_dir}/result.json`,
        JSON.stringify(ocrData, null, 2),
      );

      // Process each OCR result and download associated images
      for (let i = 0; i < this.result.ocrResults.length; i++) {
        const ocrResult = this.result.ocrResults[i];

        console.log(
          `Processing OCR result ${i}:`,
          ocrResult.prunedResult.dt_polys.length,
          'polygons detected',
        );

        const imageUrl = this.result?.ocrResults[i].ocrImage;
        if (imageUrl) {
          try {
            const img_response = await axios.get<ArrayBuffer>(imageUrl, {
              responseType: 'arraybuffer',
            });

            const filename = `${output_dir}/result_${input_filename}_${i}.jpg`;
            fs.writeFileSync(filename, Buffer.from(img_response.data));
            console.log(`Image saved to: ${filename}`);
          } catch (err) {
            const errMessage = err instanceof Error ? err.message : String(err);
            console.error(
              `Failed to download image at index ${i}:`,
              errMessage,
            );
          }
        }
      }

      const clusterPoint = this.clusterBoundingBoxes();
      console.log('clusterpoint: ', clusterPoint);

      return {
        success: true,
        message: 'OCR processing completed successfully',
        clusterPoint,
        sortedColumns: this.sortedColumnText,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      console.error('OCR API error:', errorMessage);
      throw new Error(`OCR processing failed: ${errorMessage}`);
    }
  }

  /**
   * Extract polygon centroids and perform clustering analysis
   * Analyzes OCR results for column detection using density-based clustering
   *
   * @param eps - DBSCAN epsilon parameter (neighborhood radius in pixels)
   * @param minPoints - DBSCAN minPoints parameter (minimum core point neighbors)
   * @returns Typed OcrAnalysisResult with clustering information
   * @throws Error if no OCR data is available
   */
  clusterBoundingBoxes(): OcrAnalysisResult {
    const eps = 60;
    const minPoints = 0;
    // Validate that OCR results exist
    if (!this.result || !this.result.ocrResults.length) {
      throw new Error('No OCR results available. Run predict() first.');
    }

    // Extract first result's pruned data
    const prunedResult = this.result.ocrResults[0].prunedResult;
    const polys: Polygon[] = prunedResult.dt_polys;
    this.rec_text = prunedResult.rec_texts;

    console.log(
      `\n📊 Starting clustering analysis for ${polys.length} polygons`,
    );
    console.log(`   Using DBSCAN: eps=${eps}, minPoints=${minPoints}\n`);

    // ===== STEP 1: EXTRACT POLYGON CENTROIDS =====
    // Convert each polygon to its center point for clustering
    const polygonCentroids = this.extractCentroids(polys);

    // ===== STEP 2: RUN CLUSTERING =====
    // Use DBSCAN to group polygons by column (X-axis only)
    const centroidCoords: number[][] = polygonCentroids.map(
      (pc) => [pc.centroid[0]], // Only X coordinate for column clustering
    );

    const dbscan = new clustering.DBSCAN();
    const clusterIndices = dbscan.run(centroidCoords, eps, minPoints);

    // ===== STEP 3: CONVERT CLUSTER INDICES =====
    // Map cluster indices back to original polygon indices
    const clusters: number[][] = clusterIndices.map((clusterIndices) =>
      clusterIndices.map((idx) => polygonCentroids[idx].polyIndex),
    );

    // ===== STEP 4: SORT CLUSTERS LEFT-TO-RIGHT =====
    // Order clusters by average X coordinate for proper column reading order
    const clusteringResult = this.sortClustersByPosition(
      clusters,
      polygonCentroids,
    );

    // ===== STEP 5: CREATE COLUMN INFO =====
    // Generate detailed column information
    const columns = this.createColumnInfo(
      clusteringResult.sortedClusters,
      polygonCentroids,
    );
    this.sortedColumnText = this.mapPolygonsToText();
    const detectedColumns = this.detectColumnsFromText(
      this.sortedColumnText ?? [],
    );
    this.sortedIsbn = detectedColumns.isbns;
    this.sortedAccession = detectedColumns.accessions;
    this.sortedBookName = detectedColumns.booknames;

    console.log('Columns Active: ', columns);
    console.log('Mapped Text: ', this.sortedColumnText);

    // const sortedColumns: sortedColumns = {
    //   accessions: [],
    //   booknames: [],
    //   isbns: [],
    // };

    // ===== STEP 6: COMPILE ANALYSIS RESULT =====
    const analysisResult: OcrAnalysisResult = {
      totalPolygons: polys.length,
      clustering: clusteringResult,
      columns,
      rawOcrResponse: this.result,
      polygonCentroids,
    };

    console.log(`✅ Clustering complete: Found ${columns.length} columns\n`);

    return analysisResult;
  }

  /**
   * Create sorted columns from clustered polygons
   * Organizes detected columns based on their properties
   *
   * @param sortedClusters - Clusters already sorted left-to-right
   * @param centroids - Polygon centroid data with position info
   * @returns SortedColumns object with organized column data
   */
  // private createSortedColumns(
  //   sortedClusters: number[][],
  //   centroids: PolygonCentroid[],
  // ): sortedColumns {
  //   return {
  //     accessions: [],
  //     booknames: [],
  //     isbns: [],
  //   };
  // }
  /**
   * Extract centroid (center point) from each polygon
   * Converts multi-point polygons to single representative points
   *
   * @param polys - Array of polygons (each is array of [x, y] coordinates)
   * @returns Array of PolygonCentroid objects with metadata
   */
  private extractCentroids(polys: Polygon[]): PolygonCentroid[] {
    return polys.map((poly, index) => {
      // Calculate average X coordinate
      const xCoords = poly.map((point) => point[0]);
      const avgX = xCoords.reduce((sum, x) => sum + x, 0) / xCoords.length;

      // Calculate average Y coordinate
      const yCoords = poly.map((point) => point[1]);
      const avgY = yCoords.reduce((sum, y) => sum + y, 0) / yCoords.length;

      return {
        centroid: [avgX, avgY],
        polyIndex: index,
        originalPoly: poly,
      };
    });
  }

  /**
   * Sort clusters by their average X position (left to right)
   * Creates reading order for multi-column documents
   *
   * @param clusters - Raw cluster results (arrays of polygon indices)
   * @param centroids - Polygon centroid data with position info
   * @returns ClusteringResult with sorted cluster information
   */
  private sortClustersByPosition(
    clusters: number[][],
    centroids: PolygonCentroid[],
  ): ClusteringResult {
    // Calculate average X for each cluster
    const clustersWithX = clusters.map((cluster) => {
      const avgX =
        cluster.reduce(
          (sum, polyIdx) => sum + centroids[polyIdx].centroid[0],
          0,
        ) / cluster.length;
      return { cluster, avgX };
    });

    // Sort clusters by X position (left to right)
    const sortedClusters = clustersWithX
      .sort((a, b) => a.avgX - b.avgX)
      .map((item) => item.cluster);

    return {
      clusters,
      sortedClusters,
      clusterCount: clusters.length,
    };
  }

  /**
   * Create detailed column information from sorted clusters
   * Generates reading order within each column (top to bottom)
   *
   * @param sortedClusters - Clusters already sorted left-to-right
   * @param centroids - Polygon centroid data with position info
   * @returns Array of ColumnInfo objects with full metadata
   */
  private createColumnInfo(
    sortedClusters: number[][],
    centroids: PolygonCentroid[],
  ): ColumnInfo[] {
    return sortedClusters.map((cluster, columnId) => {
      // Calculate average X position for this column
      const avgX =
        cluster.reduce(
          (sum, polyIdx) => sum + centroids[polyIdx].centroid[0],
          0,
        ) / cluster.length;

      // Sort polygons within column by Y coordinate (top to bottom)
      const sortedPolygon = [...cluster].sort((idxA, idxB) => {
        const yA = centroids[idxA].centroid[1];
        const yB = centroids[idxB].centroid[1];
        return yA - yB;
      });

      console.log('Sorted Polygons here', sortedPolygon);
      this.sortedPolygons.push(sortedPolygon);

      return {
        columnId,
        averageX: avgX,
        polygonIndices: cluster,
        sortedPolygons: sortedPolygon,
      };
    });
  }

  /**
   * Map sorted polygons to the detected text
   */
  private mapPolygonsToText(): string[][] {
    return this.sortedPolygons.map((cluster) =>
      cluster.map((polyIdx) => this.rec_text[polyIdx]),
    );
  }

  private detectColumnsFromText(sortedColumnText: string[][]): sortedColumns {
    if (!Array.isArray(sortedColumnText) || sortedColumnText.length === 0) {
      return { accessions: [], booknames: [], isbns: [] };
    }

    const normalize = (text: string): string =>
      text
        .trim()
        .replace(/[‘’“”]/g, '"')
        .replace(/\s+/g, ' ')
        .replace(/\u200B|\uFEFF/g, '');

    const headerPattern =
      /\b(isbn|accession|book\s*name|book\s*title|title|name|author|code|id|ref|reference)\b/i;
    const isbnDigitPattern = /[0-9Xx\- ]+/;
    const cleanDigits = (text: string): string =>
      text.replace(/[^0-9Xx]/g, '').toUpperCase();

    const isValidIsbn10 = (digits: string): boolean => {
      if (digits.length !== 10) return false;
      const chars = digits.split('');
      const checksum = chars.reduce((sum, char, index) => {
        const value = char === 'X' ? 10 : parseInt(char, 10);
        if (Number.isNaN(value)) return sum;
        return sum + value * (10 - index);
      }, 0);
      return checksum % 11 === 0;
    };

    const isValidIsbn13 = (digits: string): boolean => {
      if (digits.length !== 13 || !/^[0-9]{13}$/.test(digits)) return false;
      const checksum = digits
        .split('')
        .map((digit) => parseInt(digit, 10))
        .reduce((sum, digit, index) => {
          return sum + digit * (index % 2 === 0 ? 1 : 3);
        }, 0);
      return checksum % 10 === 0;
    };

    const scoreIsbnValue = (value: string): number => {
      const text = normalize(value);
      if (!text) return 0;
      if (/\bisbn\b/i.test(text)) return 0.9;
      if (!isbnDigitPattern.test(text)) return 0;
      const digits = cleanDigits(text);
      if (isValidIsbn10(digits) || isValidIsbn13(digits)) return 1;
      if (digits.length === 10 || digits.length === 13) return 0.85;
      if (digits.length >= 8 && digits.length <= 14) return 0.55;
      return 0.1;
    };

    const scoreAccessionValue = (value: string): number => {
      const text = normalize(value);
      if (!text) return 0;
      if (
        /\b(accession|acc\.?|access\b|ref\b|reference|id\b|code\b)\b/i.test(
          text,
        )
      ) {
        return 0.95;
      }

      const digits = text.replace(/[^0-9]/g, '');
      const hasLetters = /[A-Za-z]/.test(text);
      const hasSpaces = /\s/.test(text);
      const length = text.length;

      if (!hasSpaces && hasLetters && length >= 3 && length <= 16) {
        return 0.8;
      }
      if (
        !hasSpaces &&
        digits.length >= 4 &&
        digits.length <= 10 &&
        !/\bISBN\b/i.test(text)
      ) {
        return 0.65;
      }
      if (hasLetters && digits && !hasSpaces) {
        return 0.7;
      }
      return 0.15;
    };

    const scoreBookNameValue = (value: string): number => {
      const text = normalize(value);
      if (!text) return 0;
      if (/\b(book\s*name|title|book\s*title|name)\b/i.test(text)) return 0.9;
      const words = text.split(/\s+/).filter(Boolean);
      const digitShare =
        text.replace(/[^0-9]/g, '').length / Math.max(1, text.length);
      const punctuationShare =
        text.replace(/[A-Za-z0-9\s]/g, '').length / Math.max(1, text.length);

      if (words.length >= 2 && digitShare < 0.25 && punctuationShare < 0.25) {
        return 0.8;
      }
      if (words.length >= 2 && digitShare < 0.4) {
        return 0.65;
      }
      if (
        /^[A-Za-z][A-Za-z0-9\s'"&:,.-]{4,}$/.test(text) &&
        !isbnDigitPattern.test(text)
      ) {
        return 0.5;
      }
      return 0.1;
    };

    type ColumnScore = {
      index: number;
      values: string[];
      header: string;
      isbnScore: number;
      accessionScore: number;
      booknameScore: number;
    };

    const candidates: ColumnScore[] = sortedColumnText.map((column, index) => {
      const normalizedCells = column.map(normalize).filter(Boolean);
      const headerCell = normalizedCells[0] ?? '';
      const hasHeader = headerPattern.test(headerCell);
      const values = hasHeader ? normalizedCells.slice(1) : normalizedCells;
      const rowCount = Math.max(values.length, 1);

      const headerBias = {
        isbn: /\bisbn\b/i.test(headerCell) ? 0.3 : 0,
        accession: /\b(accession|acc\.|acc|ref|reference|id|code)\b/i.test(
          headerCell,
        )
          ? 0.3
          : 0,
        bookname: /\b(book\s*name|title|book\s*title|name)\b/i.test(headerCell)
          ? 0.3
          : 0,
      };

      const isbnScore =
        (values.reduce((sum, cell) => sum + scoreIsbnValue(cell), 0) +
          headerBias.isbn) /
        (rowCount + 1);
      const accessionScore =
        (values.reduce((sum, cell) => sum + scoreAccessionValue(cell), 0) +
          headerBias.accession) /
        (rowCount + 1);
      const booknameScore =
        (values.reduce((sum, cell) => sum + scoreBookNameValue(cell), 0) +
          headerBias.bookname) /
        (rowCount + 1);

      return {
        index,
        values,
        header: headerCell,
        isbnScore,
        accessionScore,
        booknameScore,
      };
    });

    const pickBest = (
      key: 'isbnScore' | 'accessionScore' | 'booknameScore',
      excluded: Set<number>,
    ) => {
      return candidates
        .filter((item) => !excluded.has(item.index))
        .reduce(
          (best, item) =>
            item[key] > best.score
              ? { index: item.index, score: item[key], values: item.values }
              : best,
          { index: -1, score: -1, values: [] as string[] },
        );
    };

    const chosen = new Set<number>();
    const isbnColumn = pickBest('isbnScore', chosen);
    if (isbnColumn.index >= 0) chosen.add(isbnColumn.index);

    const bookNameColumn = pickBest('booknameScore', chosen);
    if (bookNameColumn.index >= 0) chosen.add(bookNameColumn.index);

    const accessionColumn = pickBest('accessionScore', chosen);
    if (accessionColumn.index >= 0) chosen.add(accessionColumn.index);

    return {
      accessions: accessionColumn.values,
      booknames: bookNameColumn.values,
      isbns: isbnColumn.values,
    };
  }
}

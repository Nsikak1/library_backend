import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

/**
 * ModelSettingsDto
 * DTO for model configuration settings
 * Used for validating and transforming incoming OCR model settings
 */
export class ModelSettingsDto {
  /**
   * Whether document preprocessing was applied
   * @example false
   */
  @IsBoolean()
  use_doc_preprocessor: boolean;

  /**
   * Whether text line orientation detection was used
   * @example false
   */
  @IsBoolean()
  use_textline_orientation: boolean;
}

/**
 * PrunedResultDto
 * DTO for the processed OCR result
 * Validates and transforms the detection output
 */
export class PrunedResultDto {
  /**
   * Model settings used for this detection
   * Nested object validation
   */
  @ValidateNested()
  @Type(() => ModelSettingsDto)
  model_settings: ModelSettingsDto;

  /**
   * Array of detected text region polygons
   * Each polygon is an array of coordinate pairs [x, y]
   * @example [[[2155, 504], [2448, 496], [2448, 567], [2157, 575]]]
   */
  @IsArray()
  @IsArray({ each: true })
  dt_polys: number[][][];
}

/**
 * OcrResultDto
 * DTO for a single OCR result entry
 * Represents results from processing one image/page
 */
export class OcrResultDto {
  /**
   * The processed OCR data with polygon detections
   * Nested object validation
   */
  @ValidateNested()
  @Type(() => PrunedResultDto)
  prunedResult: PrunedResultDto;

  /**
   * URL to the OCR visualization image
   * Shows the original image with detected text regions highlighted
   * @example "https://pplines-online.bj.bcebos.com/deploy/official/paddleocr/general-ocr//4263a006.../ocr_img_0.jpg"
   */
  @IsString()
  ocrImage: string;

  /**
   * URL to the original input image
   * The source image that was processed
   * @example "https://pplines-online.bj.bcebos.com/deploy/official/paddleocr/general-ocr//4263a006.../input_img_0.jpg"
   */
  @IsString()
  inputImage: string;
}

/**
 * DataInfoDto
 * DTO for image metadata information
 */
export class DataInfoDto {
  /**
   * Image width in pixels
   * @example 2448
   */
  @IsNumber()
  width: number;

  /**
   * Image height in pixels
   * @example 3264
   */
  @IsNumber()
  height: number;

  /**
   * Image type identifier
   * @example "image"
   */
  @IsString()
  type: string;
}

/**
 * OcrResponseDto
 * DTO for the complete OCR response
 * Top-level structure returned by the PaddleOCR API
 *
 * @example
 * {
 *   "ocrResults": [
 *     {
 *       "prunedResult": {
 *         "model_settings": { ... },
 *         "dt_polys": [ [...], [...], ... ]
 *       },
 *       "ocrImage": "https://...",
 *       "inputImage": "https://..."
 *     }
 *   ],
 *   "dataInfo": { "width": 2448, "height": 3264, "type": "image" },
 *   "preprocessedImages": ["https://..."]
 * }
 */
export class OcrResponseDto {
  /**
   * Array of OCR results (typically one per page/image processed)
   * Each result contains polygon detections for that page
   */
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OcrResultDto)
  ocrResults: OcrResultDto[];

  /**
   * Metadata about the processed image
   * Includes dimensions and file type
   */
  @ValidateNested()
  @Type(() => DataInfoDto)
  dataInfo: DataInfoDto;

  /**
   * Array of URLs to preprocessed image versions
   * May contain OCR-enhanced or preprocessed versions of the input image
   * @example ["https://pplines-online.bj.bcebos.com/.../preprocessed_img_0.jpg"]
   */
  @IsArray()
  @IsString({ each: true })
  preprocessedImages: string[];
}

/**
 * PolygonCentroidDto
 * DTO for representing a polygon as its center point with metadata
 * Used in clustering operations to reduce polygon to single point
 */
export class PolygonCentroidDto {
  /**
   * Center point [x, y] of the polygon
   * Calculated as average of all corner coordinates
   * @example [2299, 535]
   */
  @IsArray()
  @IsNumber({}, { each: true })
  centroid: [number, number];

  /**
   * Original index of this polygon in the dt_polys array
   * Used to track which polygon in the original data this centroid represents
   * @example 0
   */
  @IsNumber()
  polyIndex: number;

  /**
   * Reference to the original polygon for detailed access
   * Stored for cases where full polygon data is needed
   * @example [[2155, 504], [2448, 496], [2448, 567], [2157, 575]]
   */
  @IsArray()
  @IsArray({ each: true })
  originalPoly: number[][];
}

/**
 * ClusteringResultDto
 * DTO for clustering operation results
 * Groups polygons by column/region using density clustering (DBSCAN/OPTICS)
 */
export class ClusteringResultDto {
  /**
   * Array of clusters, each containing polygon indices
   * Each cluster is an array of polygon indices that belong together
   * @example [[0, 5, 12], [1, 8], [2, 6, 10]]
   */
  @IsArray()
  @IsArray({ each: true })
  clusters: number[][];

  /**
   * Clusters sorted by X position (left to right)
   * Represents logical column order for left-to-right reading
   * @example [[1, 8], [0, 5, 12], [2, 6, 10]]
   */
  @IsArray()
  @IsArray({ each: true })
  sortedClusters: number[][];

  /**
   * Number of clusters/columns found
   * @example 3
   */
  @IsNumber()
  clusterCount: number;
}

/**
 * ColumnInfoDto
 * DTO for metadata about a detected column
 * Contains information about a single column's position and content
 */
export class ColumnInfoDto {
  /**
   * Unique column identifier (0-indexed)
   * @example 0
   */
  @IsNumber()
  columnId: number;

  /**
   * Average X position of this column
   * Used to determine column left-to-right ordering
   * @example 1350.5
   */
  @IsNumber()
  averageX: number;

  /**
   * Polygon indices in this column (unsorted)
   * Direct mapping from clustering result
   * @example [0, 5, 12]
   */
  @IsArray()
  @IsNumber({}, { each: true })
  polygonIndices: number[];

  /**
   * Polygons sorted top-to-bottom by Y coordinate
   * Represents reading order within the column
   * @example [0, 5, 12]
   */
  @IsArray()
  @IsNumber({}, { each: true })
  sortedPolygons: number[];
}

/**
 * OcrAnalysisResultDto
 * DTO for complete analysis result after clustering and organization
 * Combines raw OCR data with column clustering and reading order
 */
export class OcrAnalysisResultDto {
  /**
   * Total number of polygons detected
   * Sum of all text regions found
   * @example 47
   */
  @IsNumber()
  totalPolygons: number;

  /**
   * Clustering results with cluster information
   * Contains raw and sorted clusters
   */
  @ValidateNested()
  @Type(() => ClusteringResultDto)
  clustering: ClusteringResultDto;

  /**
   * Information about each detected column
   * Array ordered by X position (left to right)
   * Each contains polygon indices and reading order
   */
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ColumnInfoDto)
  columns: ColumnInfoDto[];

  /**
   * Original OCR response data
   * Raw output from PaddleOCR API before processing
   */
  @ValidateNested()
  @Type(() => OcrResponseDto)
  rawOcrResponse: OcrResponseDto;

  /**
   * Polygon centroids used for clustering
   * Center points extracted from each polygon
   */
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PolygonCentroidDto)
  polygonCentroids: PolygonCentroidDto[];
}

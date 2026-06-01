/**
 * OCR Response Types
 * Defines the complete type structure for the PaddleOCR API response
 */

/**
 * Coordinate pair [x, y]
 * Represents a single point in 2D space
 */
export type Coordinate = [number, number];

/**
 * Polygon representation
 * Array of coordinate pairs forming a closed shape (typically 4 points for rectangles)
 * Example: [[x1, y1], [x2, y2], [x3, y3], [x4, y4]]
 */
export type Polygon = Coordinate[];

/**
 * Model settings used for the OCR processing
 * Controls preprocessing and orientation detection behavior
 */
export interface ModelSettings {
  /** Whether document preprocessing was applied */
  use_doc_preprocessor: boolean;
  /** Whether text line orientation detection was used */
  use_textline_orientation: boolean;
}
/**
 * Text Detection Parameter
 * Contains parameter passed to the TextDetection API
 */

export interface TextDetParam {
  limit_side_len: number;
  limit_type: string;
  thresh: number;
  max_side_limit: number;
  box_thresh: number;
  unclip_ratio: number;
}

/**
 * Pruned/processed OCR result
 * Contains the cleaned detection output after model inference
 */
export interface PrunedResult {
  /** Model configuration settings used for this detection */
  model_settings: ModelSettings;
  /** Array of detected text region polygons */
  dt_polys: Polygon[];

  text_det_params: TextDetParam;
  text_type: string;
  textline_orientation_angles: number[];
  text_rec_score_thresh: number;
  return_word_box: boolean;
  rec_texts: string[];
  rec_scores: number[];
  rec_polys: Array<Array<Array<number>>>;
  recrec_boxes: Array<Array<number>>;
}

/**
 * Single OCR result entry
 * Represents the results from processing one image/page
 * Includes detected polygons, recognition results, and image URLs
 */
export interface OcrResult {
  /** The processed OCR data with polygon detections */
  prunedResult: PrunedResult;

  /** URL to the OCR visualization image (with detected regions highlighted) */
  ocrImage: string;

  /** URL to the original input image */
  inputImage: string;
}

/**
 * Data information about the processed image
 * Contains metadata like dimensions and file type
 */
export interface DataInfo {
  /** Image width in pixels */
  width: number;

  /** Image height in pixels */
  height: number;

  /** Image type (e.g., "image", "pdf") */
  type: string;
}

/**
 * Complete OCR Response
 * Top-level structure returned by the PaddleOCR API
 * Includes all OCR results, metadata, and processed image URLs
 */

export interface OcrResponse {
  /** Array of OCR results (typically one per page/image processed) */
  ocrResults: OcrResult[];

  /** Metadata about the processed image (width, height, type) */
  dataInfo: DataInfo;

  /** Array of URLs to preprocessed image versions */
  preprocessedImages: string[];
}

export interface ResposeObject {
  result: OcrResponse;
}

/**
 * Polygon Centroid
 * Represents a single polygon as its center point with metadata
 * Used for clustering operations
 */
export interface PolygonCentroid {
  /** Center point [x, y] of the polygon */
  centroid: Coordinate;
  /** Original index of this polygon in the dt_polys array */
  polyIndex: number;
  /** Reference to the original polygon */
  originalPoly: Polygon;
}

/**
 * Clustering Result
 * Groups polygons by column/region
 */
export interface ClusteringResult {
  /** Array of clusters, each containing polygon indices */
  clusters: number[][];
  /** Clusters sorted by X position (left to right) */
  sortedClusters: number[][];
  /** Number of clusters found */
  clusterCount: number;
}

/**
 * Column Information
 * Metadata about a detected column
 */
export interface ColumnInfo {
  /** Unique column identifier */
  columnId: number;
  /** Average X position of this column */
  averageX: number;
  /** Polygon indices in this column */
  polygonIndices: number[];
  /** Polygons sorted top-to-bottom by Y coordinate */
  sortedPolygons: number[];
}

/**
 * Sorted Columns
 * Organized list of recognised columns based on their properties
 */
export interface sortedColumns {
  accessions: Array<string>;
  booknames: Array<string>;
  isbns: Array<string>;
}

/**
 * OCR Analysis Result
 * Complete analysis result after clustering and organization
 */
export interface OcrAnalysisResult {
  /** Total number of polygons detected */
  totalPolygons: number;
  /** Clustering results */
  clustering: ClusteringResult;
  /** Information about each detected column */
  columns: ColumnInfo[];
  /** Original OCR response data */
  rawOcrResponse: OcrResponse;
  /** Polygon centroids used for clustering */
  polygonCentroids: PolygonCentroid[];
}

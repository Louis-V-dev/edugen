// Matrix types matching backend

/**
 * MatrixPercentageResponse - matches BE MatrixPercentageResponse
 * Embedded trong MatrixResponse
 */
export interface MatrixPercentageResponse {
  percentageReading?: number | null; // % Đọc
  percentageWriting?: number | null; // % Viết
  percentageRecognition?: number | null; // % Nhận biết
  percentageUnderstanding?: number | null; // % Thông hiểu
  percentageApplication?: number | null; // % Vận dụng
  percentageHighApplication?: number | null; // % Vận dụng cao
  percentageBasic?: number | null; // % Cơ bản (tự động tính = Nhận biết + Thông hiểu)
  percentageAdvanced?: number | null; // % Nâng cao (tự động tính = Vận dụng + Vận dụng cao)
  totalScore?: number | null; // Tổng điểm đề
}

/**
 * MatrixPercentageRequest - matches BE MatrixPercentageRequest
 * Embedded trong MatrixRequest
 */
export interface MatrixPercentageRequest {
  percentageReading?: number | null; // % Đọc
  percentageWriting?: number | null; // % Viết
  percentageRecognition?: number | null; // % Nhận biết
  percentageUnderstanding?: number | null; // % Thông hiểu
  percentageApplication?: number | null; // % Vận dụng
  percentageHighApplication?: number | null; // % Vận dụng cao
  // percentageBasic và percentageAdvanced sẽ được tự động tính ở backend
  totalScore?: number | null; // Tổng điểm đề
}

/**
 * MatrixResponse - matches BE MatrixResponse
 * GET /api/matrices, GET /api/matrices/{id}, POST /api/matrices, PUT /api/matrices/{id}
 */
export interface MatrixResponse {
  id: number;
  gradeId: number;
  gradeName?: string;
  name: string;
  assessmentType: string;
  assessmentTypeLabel?: string;
  totalQuestions: number;
  percentage?: MatrixPercentageResponse | null;
  details?: MatrixDetailResponse[];
  isDeleted?: boolean;
  isActive?: boolean;
  createdBy?: string;
  updatedBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * MatrixRequest - matches BE MatrixRequest
 * POST /api/matrices, PUT /api/matrices/{id}
 */
export interface MatrixRequest {
  gradeId: number;
  name: string;
  assessmentType?: string | null;
  assessmentTypeLabel?: string | null;
  totalQuestions: number;
  percentage?: MatrixPercentageRequest | null;
}

/**
 * TopicInfo - matches BE MatrixDetailResponse.TopicInfo
 */
export interface TopicInfo {
  topicId: number;
  topicName: string;
  lessons?: TopicLesson[];
}

export interface TopicLesson {
  lessonId: number;
  lessonName: string;
  lessonOrder?: number | null;
}

/**
 * MatrixDetailResponse - matches BE MatrixDetailResponse
 * GET /api/matrix-details, GET /api/matrix-details/{id}
 * Now supports multiple topics per detail
 */
export interface MatrixDetailResponse {
  id: number;
  matrixId: number;
  matrixName?: string;
  topics: TopicInfo[]; // Changed from single topicId/topicName to array of topics
  levelId: number;
  levelName?: string;
  questionTypeId?: number | null;
  questionType?: string | null;
  questionTypeName?: string | null;
  skillId?: number | null;
  skillName?: string | null;
  quantity: number;
}

/**
 * MatrixDetailRequest - matches BE MatrixDetailRequest
 * POST /api/matrix-details, PUT /api/matrix-details/{id}
 * Now supports multiple topics per detail
 */
export interface MatrixDetailRequest {
  matrixId: number;
  topicIds: number[]; // Changed from single topicId to array of topicIds
  levelId: number;
  questionType?: string | null;
  skillId?: number | null;
  quantity: number;
}

/**
 * MatrixWithDetailsRequest - matches BE MatrixWithDetailsRequest
 * POST /api/matrices/with-details
 * Create entire matrix with all details in one request
 */
export interface MatrixWithDetailsRequest {
  gradeId: number;
  name: string;
  totalQuestions: number;
  percentage?: MatrixPercentageRequest | null;
  details: MatrixDetailItemRequest[];
}

export interface MatrixDetailItemRequest {
  topicIds: number[];
  levelId: number;
  questionTypeId?: number | null;
  skillId?: number | null;
  quantity: number;
}

/**
 * MatrixTableResponse - matches BE MatrixTableResponse
 * GET /api/matrices/{id}/table
 * 2D table view of matrix for display
 */
export interface MatrixTableResponse {
  matrixId: number;
  matrixName: string;
  gradeId: number;
  gradeName: string;
  totalQuestions: number;
  percentage?: MatrixPercentageResponse | null;
  levels: LevelColumn[];
  rows: MatrixRow[];
  summary: MatrixSummaryRow;
}

export interface LevelColumn {
  levelId: number;
  levelName: string;
  order: number; // 1=Nhận biết, 2=Thông hiểu, 3=Vận dụng, 4=Vận dụng cao
}

export interface MatrixRow {
  rowNumber: number;
  skillId: number;
  skillName: string;
  topics: TopicInfo[];
  topicsDescription: string;
  cells: MatrixCell[];
  rowTotal: number;
}

export interface MatrixCell {
  levelId: number;
  levelName: string;
  questionTypeId: number | null;
  questionTypeName: string | null;
  questionTypeCode: string; // "TN" or "TL"
  quantity: number;
  matrixDetailId: number | null;
}

export interface MatrixSummaryRow {
  levelSummaries: LevelSummary[];
  grandTotal: number;
}

export interface LevelSummary {
  levelId: number;
  levelName: string;
  multipleChoiceCount: number;
  essayCount: number;
  levelTotal: number;
  percentage: number;
}

/**
 * MatrixDetailInfo - Internal interface for exam form modal
 * Used to group matrix details by topic and skill
 */
export interface MatrixDetailInfo {
  id: number;
  topicId: number;
  topicName: string;
  levelId: number | null;
  levelName: string;
  questionTypeId: number | null;
  questionTypeName: string;
  skillId: number | null;
  skillName: string;
  quantity: number;
}

/**
 * MatrixTopicGroup - Internal interface for exam form modal
 * Groups matrix details by topic with associated lessons
 */
export interface MatrixTopicGroup {
  topicId: number;
  topicName: string;
  details: MatrixDetailInfo[];
  lessons: TopicLesson[];
}

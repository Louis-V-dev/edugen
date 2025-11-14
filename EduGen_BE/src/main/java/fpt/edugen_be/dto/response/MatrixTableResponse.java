package fpt.edugen_be.dto.response;

import lombok.*;

import java.util.List;

/**
 * Response DTO cho ma trận dạng bảng 2 chiều
 * Dùng để hiển thị ma trận theo format giống hình mẫu
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MatrixTableResponse {

    private Long matrixId;
    private String matrixName;
    private Long gradeId;
    private String gradeName;
    private String assessmentType; // Enum name (e.g., "MIDTERM")
    private String assessmentTypeLabel; // Display name (e.g., "Kiểm tra giữa kỳ")
    private Integer totalQuestions;
    private MatrixPercentageResponse percentage;

    /**
     * Danh sách các level (cột trong bảng)
     */
    private List<LevelColumn> levels;

    /**
     * Danh sách các hàng trong ma trận (theo topic/skill)
     */
    private List<MatrixRow> rows;

    /**
     * Dòng tổng cuối cùng
     */
    private MatrixSummaryRow summary;

    /**
     * Class đại diện cho một cột level
     */
    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LevelColumn {
        private Long levelId;
        private String levelName;
        private Integer order; // Thứ tự: 1=Nhận biết, 2=Thông hiểu, 3=Vận dụng, 4=Vận dụng cao
    }

    /**
     * Class đại diện cho một hàng trong ma trận
     */
    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MatrixRow {
        private Integer rowNumber; // STT
        private Long skillId;
        private String skillName;
        private List<TopicInfo> topics; // Danh sách topics trong hàng này
        private String topicsDescription; // Mô tả nội dung các topic

        /**
         * Các ô trong hàng này, theo thứ tự level
         * Mỗi level có 2 ô: TN và TL
         */
        private List<MatrixCell> cells;

        private Integer rowTotal; // Tổng số câu hỏi của hàng
    }

    /**
     * Class đại diện cho một ô trong ma trận
     */
    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MatrixCell {
        private Long levelId;
        private String levelName;
        private Long questionTypeId;
        private String questionTypeName;
        private String questionTypeCode; // "TN" hoặc "TL"
        private Integer quantity;
        private Long matrixDetailId; // ID của matrix detail tương ứng
    }

    /**
     * Thông tin topic
     */
    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TopicInfo {
        private Long topicId;
        private String topicName;
    }

    /**
     * Dòng tổng cuối cùng của ma trận
     */
    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MatrixSummaryRow {
        /**
         * Tổng số câu theo từng level và question type
         */
        private List<LevelSummary> levelSummaries;

        private Integer grandTotal; // Tổng số câu hỏi của toàn bộ ma trận
    }

    /**
     * Tổng theo level
     */
    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LevelSummary {
        private Long levelId;
        private String levelName;
        private Integer multipleChoiceCount; // Số câu TN
        private Integer essayCount; // Số câu TL
        private Integer levelTotal; // Tổng câu của level này
        private Double percentage; // % của level này
    }
}


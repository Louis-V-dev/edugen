package fpt.edugen_be.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * DTO để trả về các tỉ lệ % cho Frontend
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MatrixPercentageResponse {

    // Tỉ lệ % theo Kỹ năng (Skill)
    private Double percentageReading; // % Đọc
    private Double percentageWriting; // % Viết
    // Tỉ lệ % theo Mức độ nhận thức (Level)
    private Double percentageRecognition; // % Nhận biết
    private Double percentageUnderstanding; // % Thông hiểu
    private Double percentageApplication; // % Vận dụng
    private Double percentageHighApplication; // % Vận dụng cao

    // Tỉ lệ % theo Loại câu hỏi (QuestionType)
    private Double percentageMultipleChoice; // % Trắc nghiệm
    private Double percentageEssay; // % Tự luận

    // Tổng điểm của đề thi
    private Integer totalScore; // Tổng điểm đề
}


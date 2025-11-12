package fpt.edugen_be.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Embedded class để lưu các tỉ lệ % của ma trận đề kiểm tra
 */
@Embeddable
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MatrixPercentage {

    // Tỉ lệ % theo Kỹ năng (Skill)
    @Column(name = "percentage_reading")
    private Double percentageReading; // % Đọc (ví dụ: 60.0)

    @Column(name = "percentage_writing")
    private Double percentageWriting; // % Viết (ví dụ: 40.0)

    // Tỉ lệ % theo Mức độ nhận thức (Level)
    @Column(name = "percentage_recognition")
    private Double percentageRecognition; // % Nhận biết (ví dụ: 30.0)

    @Column(name = "percentage_understanding")
    private Double percentageUnderstanding; // % Thông hiểu (ví dụ: 40.0)

    @Column(name = "percentage_application")
    private Double percentageApplication; // % Vận dụng (ví dụ: 20.0)

    @Column(name = "percentage_high_application")
    private Double percentageHighApplication; // % Vận dụng cao (ví dụ: 10.0)

    // Tỉ lệ % theo Loại câu hỏi (QuestionType)
    @Column(name = "percentage_multiple_choice")
    private Double percentageMultipleChoice; // % Trắc nghiệm (ví dụ: 70.0)

    @Column(name = "percentage_essay")
    private Double percentageEssay; // % Tự luận (ví dụ: 30.0)

    // Tổng điểm của đề thi
    @Column(name = "total_score")
    private Integer totalScore; // Tổng điểm đề (ví dụ: 10 điểm)
}


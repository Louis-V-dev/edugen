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

    // Tỉ lệ % theo Nhóm độ khó (Tổng hợp)
    // 70% Cơ bản = Nhận biết (30%) + Thông hiểu (40%)
    @Column(name = "percentage_basic")
    private Double percentageBasic; // % Cơ bản (ví dụ: 70.0)

    // 30% Nâng cao = Vận dụng (20%) + Vận dụng cao (10%)
    @Column(name = "percentage_advanced")
    private Double percentageAdvanced; // % Nâng cao (ví dụ: 30.0)

    // Tổng điểm của đề thi
    @Column(name = "total_score")
    private Integer totalScore; // Tổng điểm đề (ví dụ: 10 điểm)
}


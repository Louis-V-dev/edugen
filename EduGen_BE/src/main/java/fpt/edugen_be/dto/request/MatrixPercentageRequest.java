package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * DTO để nhận các tỉ lệ % từ Frontend
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MatrixPercentageRequest {

    // Tỉ lệ % theo Kỹ năng (Skill)
    @DecimalMin(value = "0.0", message = "Tỉ lệ % Đọc phải lớn hơn hoặc bằng 0")
    @DecimalMax(value = "100.0", message = "Tỉ lệ % Đọc phải nhỏ hơn hoặc bằng 100")
    private Double percentageReading; // % Đọc

    @DecimalMin(value = "0.0", message = "Tỉ lệ % Viết phải lớn hơn hoặc bằng 0")
    @DecimalMax(value = "100.0", message = "Tỉ lệ % Viết phải nhỏ hơn hoặc bằng 100")
    private Double percentageWriting; // % Viết

    // Tỉ lệ % theo Mức độ nhận thức (Level)
    @DecimalMin(value = "0.0", message = "Tỉ lệ % Nhận biết phải lớn hơn hoặc bằng 0")
    @DecimalMax(value = "100.0", message = "Tỉ lệ % Nhận biết phải nhỏ hơn hoặc bằng 100")
    private Double percentageRecognition; // % Nhận biết

    @DecimalMin(value = "0.0", message = "Tỉ lệ % Thông hiểu phải lớn hơn hoặc bằng 0")
    @DecimalMax(value = "100.0", message = "Tỉ lệ % Thông hiểu phải nhỏ hơn hoặc bằng 100")
    private Double percentageUnderstanding; // % Thông hiểu

    @DecimalMin(value = "0.0", message = "Tỉ lệ % Vận dụng phải lớn hơn hoặc bằng 0")
    @DecimalMax(value = "100.0", message = "Tỉ lệ % Vận dụng phải nhỏ hơn hoặc bằng 100")
    private Double percentageApplication; // % Vận dụng

    @DecimalMin(value = "0.0", message = "Tỉ lệ % Vận dụng cao phải lớn hơn hoặc bằng 0")
    @DecimalMax(value = "100.0", message = "Tỉ lệ % Vận dụng cao phải nhỏ hơn hoặc bằng 100")
    private Double percentageHighApplication; // % Vận dụng cao

    // Tỉ lệ % theo Loại câu hỏi (QuestionType)
    @DecimalMin(value = "0.0", message = "Tỉ lệ % Trắc nghiệm phải lớn hơn hoặc bằng 0")
    @DecimalMax(value = "100.0", message = "Tỉ lệ % Trắc nghiệm phải nhỏ hơn hoặc bằng 100")
    private Double percentageMultipleChoice; // % Trắc nghiệm

    @DecimalMin(value = "0.0", message = "Tỉ lệ % Tự luận phải lớn hơn hoặc bằng 0")
    @DecimalMax(value = "100.0", message = "Tỉ lệ % Tự luận phải nhỏ hơn hoặc bằng 100")
    private Double percentageEssay; // % Tự luận

    // Tổng điểm của đề thi
    @Min(value = 1, message = "Tổng điểm đề thi phải lớn hơn 0")
    private Integer totalScore; // Tổng điểm đề (ví dụ: 10 điểm)
}


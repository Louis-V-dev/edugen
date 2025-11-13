package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ExamQuestionRequest {

    @NotNull(message = "ID đề thi không được để trống")
    private Long examId;

    @NotNull(message = "Yêu cầu đề thi không được để trống")
    private Long examRequirementId;

    @NotNull(message = "Câu hỏi không được để trống")
    private Long questionId;

    private Long lessonId;

    private String questionText;

    @Min(value = 0, message = "Thứ tự hiển thị phải lớn hơn hoặc bằng 0")
    private Integer displayOrder;

    @Min(value = 0, message = "Điểm số phải lớn hơn hoặc bằng 0")
    private Integer points;
}



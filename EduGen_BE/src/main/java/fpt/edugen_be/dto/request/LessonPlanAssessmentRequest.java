package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class LessonPlanAssessmentRequest {

    @NotBlank(message = "Loại đánh giá không được để trống")
    private String type;

    private List<@Size(max = 1000, message = "Câu hỏi không được vượt quá 1000 ký tự") String> questions;

    private List<@Size(max = 1000, message = "Tiêu chí không được vượt quá 1000 ký tự") String> criteria;

    @Min(value = 0, message = "Điểm số đánh giá phải là số không âm")
    private Integer points;
}

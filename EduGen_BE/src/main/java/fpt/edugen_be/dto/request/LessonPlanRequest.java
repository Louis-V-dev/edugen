package fpt.edugen_be.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class LessonPlanRequest {

    @NotNull(message = "Khối lớp không được để trống")
    private Long gradeId;

    @NotNull(message = "Bài học không được để trống")
    private Long lessonId;

    @NotBlank(message = "Tiêu đề không được để trống")
    @Size(max = 255, message = "Tiêu đề không được vượt quá 255 ký tự")
    private String title;

    @NotBlank(message = "Trạng thái không được để trống")
    private String status;

    @Min(value = 0, message = "Thời lượng phải là số không âm")
    private Integer duration;

    @Min(value = 0, message = "Số lượng học sinh phải là số không âm")
    private Integer students;

    private List<@Size(max = 500, message = "Mỗi mục tiêu không được vượt quá 500 ký tự") String> objectives;

    private List<@Size(max = 500, message = "Mỗi tài liệu không được vượt quá 500 ký tự") String> materials;

    private List<@Valid LessonPlanActivityRequest> activities;

    @Valid
    private LessonPlanAssessmentRequest assessment;

    private UUID createdById;
}

package fpt.edugen_be.dto.request.question;

import fpt.edugen_be.dto.request.option.UpdationOptionRequest;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.util.List;
import java.util.UUID;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class UpdationQuestionRequest {
    @NotNull(message = "Phải xác định loại câu hỏi")
    String questionType;

    @NotBlank(message = "Nội dung câu hỏi không được để trống")
    String questionText;

    String explanationText;

    String imgUrl;

    @NotNull(message = "Mức độ không được để trống")
    Long levelId; // ID của Level entity thay vì enum string

    Long gradeId; // ID của Grade entity (optional)

    Long lessonId; // ID của Lesson entity (optional)

    List<UpdationOptionRequest> updationOptionRequests;

    Boolean isDeleted;

    Boolean isActive;
}

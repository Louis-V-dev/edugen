package fpt.edugen_be.dto.request.question;

import fpt.edugen_be.dto.request.option.CreationOptionRequest;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.math.BigDecimal;
import java.util.List;


@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class CreationQuestionRequest {
    @NotNull(message = "Phải xác định loại câu hỏi")
    String questionType;

    @NotBlank(message = "Nội dung câu hỏi không được để trống")
    String questionText;

    String explanationText;

    BigDecimal points;

    String imgUrl;

    @NotNull(message = "Mức độ không được để trống")
    Long levelId; // ID của Level entity thay vì enum string

    List<CreationOptionRequest> creationOptionRequests;
}

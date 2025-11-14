package fpt.edugen_be.dto.request.passage;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class PassageRequest {

    @NotBlank(message = "Tiêu đề đoạn văn không được để trống")
    String title;

    @NotBlank(message = "Nội dung đoạn văn không được để trống")
    String content;

    @NotNull(message = "Vui lòng chọn kỹ năng cho đoạn văn")
    Long skillId;
}


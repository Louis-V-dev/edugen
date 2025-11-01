package fpt.edugen_be.dto.request.option;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
public class UpdationOptionRequest {

    @NotBlank(message = "Option text không được để trống")
    @Size(max = 500, message = "Option text tối đa 500 ký tự")
    String optionText;

    @Size(max = 1000, message = "Explanation tối đa 1000 ký tự")
    String explanationOption;

    @NotNull(message = "Phải xác định option đúng hay sai")
    Boolean isCorrect;

    Boolean isDeleted;

    Boolean isActive;

}

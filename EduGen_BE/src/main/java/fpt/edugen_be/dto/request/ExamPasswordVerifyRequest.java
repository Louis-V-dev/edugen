package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExamPasswordVerifyRequest {
    @NotBlank(message = "Mật khẩu không được để trống")
    private String password;
}


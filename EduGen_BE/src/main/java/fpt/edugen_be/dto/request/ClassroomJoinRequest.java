package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class ClassroomJoinRequest {

    @NotBlank(message = "Mật khẩu lớp học không được để trống")
    private String password;
}


package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class ClassroomJoinRequest {

    @NotBlank(message = "Mật khẩu lớp học không được để trống")
    @Size(min = 6, max = 100, message = "Mật khẩu lớp học phải từ 6 đến 100 ký tự")
    private String password;
}


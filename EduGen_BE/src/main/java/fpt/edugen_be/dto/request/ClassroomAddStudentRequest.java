package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class ClassroomAddStudentRequest {

    @NotBlank(message = "Email học sinh không được để trống")
    @Email(message = "Email không hợp lệ")
    private String email;
}


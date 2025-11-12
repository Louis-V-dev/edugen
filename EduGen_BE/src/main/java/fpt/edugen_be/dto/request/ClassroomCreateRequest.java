package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class ClassroomCreateRequest {

    @NotBlank(message = "Tên lớp học không được để trống")
    @Size(max = 150, message = "Tên lớp học không được vượt quá 150 ký tự")
    private String name;

    @NotBlank(message = "Mật khẩu lớp học không được để trống")
    @Size(min = 6, max = 100, message = "Mật khẩu lớp học phải từ 6 đến 100 ký tự")
    private String password;

    @NotNull(message = "Khối lớp không được để trống")
    private Long gradeId;

    private Integer maxStudents;
}


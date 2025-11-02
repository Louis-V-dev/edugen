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
public class GradeRequest {

    @NotBlank(message = "Tên khối lớp không được để trống")
    @Size(max = 255, message = "Tên khối lớp không được vượt quá 255 ký tự")
    private String gradeName;

    @NotNull(message = "Cấp độ không được để trống")
    private Integer gradeLevel;

    @Size(max = 100, message = "Loại chương trình không được vượt quá 100 ký tự")
    private String curriculumType;

    private String description;

    private String status;
}

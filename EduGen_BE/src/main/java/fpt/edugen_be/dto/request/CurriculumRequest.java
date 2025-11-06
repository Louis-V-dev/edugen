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
public class CurriculumRequest {

    @NotNull(message = "Khối lớp không được để trống")
    private Long gradeId;

    @NotBlank(message = "Tên giáo trình không được để trống")
    @Size(max = 255, message = "Tên giáo trình không được vượt quá 255 ký tự")
    private String name;

    @Size(max = 100, message = "Loại giáo trình không được vượt quá 100 ký tự")
    private String curriculumType; // "Cơ bản", "Nâng cao", "Lớp chuyên"

    @Size(max = 50, message = "Năm học không được vượt quá 50 ký tự")
    private String academicYear; // "2024-2025"

    private Integer semester; // 1 hoặc 2

    private String description;
}



package fpt.edugen_be.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class CurriculumRequest {

    @NotNull(message = "Khối lớp không được để trống")
    private Long gradeId;

    @NotBlank(message = "Tên giáo trình không được để trống")
    @Size(max = 255, message = "Tên giáo trình không được vượt quá 255 ký tự")
    private String curriculumName;

    @Size(max = 100, message = "Mã giáo trình không được vượt quá 100 ký tự")
    private String curriculumCode;

    @Size(max = 50, message = "Năm học không được vượt quá 50 ký tự")
    private String academicYear; // "2024-2025"

    private String description;

    private String status; // "DRAFT", "ACTIVE", "ARCHIVED"

    private UUID createdById;

    @Valid
    private List<CurriculumSemesterRequest> semesters;
}



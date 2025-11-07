package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class CurriculumSemesterRequest {

    @NotNull(message = "Số thứ tự học kỳ không được để trống")
    private Integer semesterNumber;

    @NotBlank(message = "Tên học kỳ không được để trống")
    @Size(max = 100, message = "Tên học kỳ không được vượt quá 100 ký tự")
    private String semesterName;

    private LocalDate startDate;

    private LocalDate endDate;

    private Integer totalPeriods;
}


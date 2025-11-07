package fpt.edugen_be.dto.response;

import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CurriculumSemesterResponse {
    private Long id;
    private Long curriculumId;
    private Integer semesterNumber;
    private String semesterName;
    private LocalDate startDate;
    private LocalDate endDate;
    private Integer totalPeriods;
    private List<LessonResponse> lessons;
    private Boolean isDeleted;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}


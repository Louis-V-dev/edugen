package fpt.edugen_be.dto.response;

import lombok.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CurriculumResponse {
    private Long id;
    private Long gradeId;
    private String gradeName;
    private String curriculumName;
    private String curriculumCode;
    private String academicYear;
    private String description;
    private String status; // "DRAFT", "ACTIVE", "ARCHIVED"
    private UUID createdById;
    private List<CurriculumSemesterResponse> semesters;
    private Boolean isDeleted;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}



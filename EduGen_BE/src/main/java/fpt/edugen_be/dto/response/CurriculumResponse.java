package fpt.edugen_be.dto.response;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CurriculumResponse {
    private Long id;
    private Long gradeId;
    private String gradeName;
    private String name;
    private String curriculumType;
    private String academicYear;
    private Integer semester;
    private String description;
    private Boolean isDeleted;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}



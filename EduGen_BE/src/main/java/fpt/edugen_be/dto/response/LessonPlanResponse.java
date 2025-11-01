package fpt.edugen_be.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LessonPlanResponse {

    private String id;
    private Long gradeId;
    private String grade;
    private Long lessonId;
    private String lesson;
    private String title;
    private Integer duration;
    private Integer students;
    private List<String> objectives;
    private List<String> materials;
    private List<LessonPlanActivityResponse> activities;
    private LessonPlanAssessmentResponse assessment;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String createdBy;
    private UUID createdById;
}

package fpt.edugen_be.dto.response;

import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExamResponse {
    private Long id;
    private MatrixResponse matrix;
    private Long gradeId;
    private Long curriculumSemesterId;
    private Long lessonId;
    private Long lessonPlanId;
    private Long classroomId;
    private String classroomName;
    private String name;
    private String description;
    private Integer durationMinutes;
    private Integer totalPoints;
    private String password;
    private Boolean alwaysOpen;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Boolean shuffleQuestions;
    private Boolean shuffleAnswers;
    private Boolean allowReviewAnswers;
    private Boolean allowInstantResult;
    private Boolean showScoreDuringExam;
    private Boolean isDeleted;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String createdBy;
    private String updatedBy;
    private List<ExamRequirementResponse> requirements;
    private List<ExamQuestionResponse> examQuestions;
}


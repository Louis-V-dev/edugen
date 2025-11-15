package fpt.edugen_be.dto.response;

import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExamQuestionResponse {
    private Long id;
    private Long examId;
    private Long questionId;
    private Long gradeId;
    private String gradeName;
    private Long topicId;
    private String topicName;
    private Long lessonId;
    private String lessonName;
    private Long levelId;
    private String levelName;
    private String questionType;
    private String questionText;
    private Integer displayOrder;
    private Integer points;
    private Long examRequirementId;
    private Integer requiredQuantity;
    private Integer currentQuantity;
    private Integer remainingQuantity;
    private Boolean isDeleted;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String createdBy;
    private String updatedBy;
    
    // Additional fields for exam taking
    private Long skillId;
    private String skillName;
    private List<OptionResponse> options;
    private Long passageId;
    private String passageContent;
}


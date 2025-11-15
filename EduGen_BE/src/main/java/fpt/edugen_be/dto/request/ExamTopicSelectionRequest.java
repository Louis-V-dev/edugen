package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExamTopicSelectionRequest {

    @NotNull(message = "topicId không được để trống")
    private Long topicId;

    private List<Long> lessonIds;
    
    private Long lessonId; // Single lesson for skill-based selection
    private Long skillId; // READING or WRITING
    private String mode; // 'question' or 'passage'
    private Long passageId; // If mode is 'passage'
    private List<Long> selectedQuestionIds; // Selected question IDs for each matrix detail
}



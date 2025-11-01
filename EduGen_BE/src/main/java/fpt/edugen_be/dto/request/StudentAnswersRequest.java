package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class StudentAnswersRequest {
    
    @NotNull(message = "ID lần làm bài không được để trống")
    private Long attemptId;
    
    @NotNull(message = "ID câu hỏi đề thi không được để trống")
    private Long examQuestionId;
    
    private String answerText;
    
    private Boolean isCorrect;
    
    private Double pointsEarned;
}


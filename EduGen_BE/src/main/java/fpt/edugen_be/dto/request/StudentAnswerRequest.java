package fpt.edugen_be.dto.request;

import lombok.*;

import java.util.List;

/**
 * DTO để lưu câu trả lời của học sinh
 */
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class StudentAnswerRequest {
    
    private Long questionId; // ID của câu hỏi từ question bank (optional - nếu dùng question bank)
    
    private Long examQuestionId; // ID của câu hỏi từ đề thi (optional - nếu dùng exam question)
    
    private Long examId; // ID của đề thi (optional)
    
    private Long attemptId; // ID của attempt (optional)
    
    private String sessionId; // Session ID để track một lần làm bài (optional - nếu có attemptId thì không cần)
    
    private List<Long> selectedOptionIds; // Danh sách option IDs mà học sinh đã chọn (cho multiple choice)
    
    private String answerText; // Nội dung câu trả lời (cho essay questions)
    
    @Builder.Default
    private Boolean isDraft = true; // Đánh dấu là draft hay đã submit
}


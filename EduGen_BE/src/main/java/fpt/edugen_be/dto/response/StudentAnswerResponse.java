package fpt.edugen_be.dto.response;

import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

/**
 * DTO để trả về câu trả lời của học sinh
 */
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class StudentAnswerResponse {
    
    private Long id;
    
    private Long studentId;
    
    private Long questionId; // ID của câu hỏi từ question bank
    
    private String questionText; // Nội dung câu hỏi (để hiển thị)
    
    private Long examQuestionId; // ID của câu hỏi từ đề thi
    
    private String examQuestionText; // Nội dung câu hỏi từ đề thi (để hiển thị)
    
    private Long examId;
    
    private String examName; // Tên đề thi (để hiển thị)
    
    private Long attemptId;
    
    private String sessionId;
    
    private List<Long> selectedOptionIds; // Danh sách option IDs đã chọn
    
    private String answerText; // Nội dung câu trả lời
    
    private Boolean isDraft;
    
    private LocalDateTime answeredAt;
    
    private Boolean isCorrect; // Đánh dấu đúng/sai (tính sau khi submit)
    
    private Double pointsEarned; // Điểm đạt được (tính sau khi submit)
    
    private LocalDateTime createdAt;
    
    private LocalDateTime updatedAt;
}


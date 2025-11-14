package fpt.edugen_be.dto.response;

import fpt.edugen_be.enums.SubmissionType;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentSubmissionResponse {
    private Long id; // Exam ID
    private String title; // Exam name
    private SubmissionType type; // Dựa vào assessmentType từ Matrix
    private Long classroomId;
    private String classroomName;
    private LocalDateTime deadline; 
    private LocalDateTime startTime; 
    private String status; // 'pending' | 'submitted' | 'overdue' | 'in_progress'
    private LocalDateTime submittedAt; // completedAt từ Attempts nếu đã nộp
    private Long attemptId; // ID của Attempts nếu đã bắt đầu
    private Double score; // Điểm nếu đã chấm
    private Integer durationMinutes;
    private Integer totalPoints;
    private String description;
}


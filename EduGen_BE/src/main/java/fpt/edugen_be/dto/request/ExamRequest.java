package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ExamRequest {
    
    @NotNull(message = "ID ma trận không được để trống")
    private Long matrixId;
    
    // Liên kết phạm vi nội dung/khối (tùy chọn)
    private Long gradeId;
    private Long curriculumSemesterId;
    private Long lessonId;
    private Long lessonPlanId;

    private Long classroomId;

    private String assessmentType;

    private List<ExamTopicSelectionRequest> topicSelections;
    
    @Size(max = 255, message = "Tên đề thi không được vượt quá 255 ký tự")
    private String name;
    
    @Size(max = 1000, message = "Mô tả không được vượt quá 1000 ký tự")
    private String description;
    
    @Min(value = 1, message = "Thời gian làm bài phải lớn hơn 0")
    private Integer durationMinutes;

    private String password;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Boolean alwaysOpen;
    private Boolean allowReviewAnswers;
    private Boolean allowInstantResult;
    private Boolean showScoreDuringExam;
    
    @Min(value = 1, message = "Số lần làm bài tối đa phải lớn hơn 0 (để trống = không giới hạn)")
    private Integer maxAttempts; // Số lần làm bài tối đa (null = không giới hạn)
}